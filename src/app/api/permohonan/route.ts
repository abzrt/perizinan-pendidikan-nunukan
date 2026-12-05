import { NextResponse } from "next/server";
import crypto from "crypto";
import path from "path";
import { mkdir, writeFile } from "fs/promises";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { APPLICATION_DOC_TYPES } from "@/lib/constants";
import { buildDriveFolderName, uploadToGoogleDrive } from "@/lib/gdrive";

export const maxDuration = 60;

const ALLOWED_EXT = new Set([".pdf", ".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif", ".doc", ".docx", ".xls", ".xlsx"]);
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10MB

function generateTrackingCode(): string {
  const year = new Date().getFullYear();
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `REG-NNK-${year}-${rand}`;
}

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search")?.trim() || "";
  const status = searchParams.get("status") || "";
  const jenjang = searchParams.get("jenjang") || "";
  const jenisSk = searchParams.get("jenisSk") || "";

  const where: Record<string, unknown> = {};
  if (status && status !== "ALL") where.status = status;
  if (jenjang && jenjang !== "ALL") where.jenjang = jenjang;
  if (jenisSk && jenisSk !== "ALL") where.jenisSk = jenisSk;
  if (search) {
    where.OR = [
      { trackingCode: { contains: search } },
      { schoolName: { contains: search } },
      { applicantName: { contains: search } },
      { foundationName: { contains: search } },
    ];
  }

  const [applications, allStatuses] = await Promise.all([
    prisma.permitApplication.findMany({
      where,
      include: {
        district: true,
        documents: true,
        skDocument: {
          select: { id: true, skNumber: true, workflowStatus: true, verificationCode: true },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.permitApplication.groupBy({
      by: ["status"],
      _count: { id: true },
    }),
  ]);

  const counts: Record<string, number> = {};
  for (const row of allStatuses) {
    counts[row.status] = row._count.id;
  }

  return NextResponse.json({ applications, counts });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk menggunakan akun pemohon terlebih dahulu." },
      { status: 401 }
    );
  }

  try {
    const formData = await req.formData();

    const getStr = (key: string) => String(formData.get(key) || "").trim();

    const jenisSk = getStr("jenisSk") || "OPERASIONAL";
    const tipePermohonan = getStr("tipePermohonan") || "BARU";
    const jenjang = getStr("jenjang");
    const subJenjang = getStr("subJenjang") || jenjang;
    const statusSekolah = getStr("statusSekolah");
    const applicantName = getStr("applicantName");
    const applicantPosition = getStr("applicantPosition");
    const applicantPhone = getStr("applicantPhone");
    const applicantEmail = getStr("applicantEmail");
    const applicantNik = getStr("applicantNik");
    const applicantNpwp = getStr("applicantNpwp");
    const schoolName = getStr("schoolName");
    const npsn = getStr("npsn");
    const principalName = getStr("principalName");
    const districtId = Number(getStr("districtId"));
    const village = getStr("village");
    const address = getStr("address");
    const foundationName = getStr("foundationName");
    const aktaNotarisNo = getStr("aktaNotarisNo");
    const aktaNotarisDate = getStr("aktaNotarisDate");
    const notarisName = getStr("notarisName");
    const skKemenkumhamNo = getStr("skKemenkumhamNo");
    const skKemenkumhamDate = getStr("skKemenkumhamDate");
    const ketuaYayasan = getStr("ketuaYayasan");
    const suratPermohonanNo = getStr("suratPermohonanNo");
    const suratPermohonanDate = getStr("suratPermohonanDate");
    const rekomendasiCamatNo = getStr("rekomendasiCamatNo");
    const rekomendasiKadesNo = getStr("rekomendasiKadesNo");
    const rekomendasiUptPpdmNo = getStr("rekomendasiUptPpdmNo");
    const nibNo = getStr("nibNo");
    const statusTanah = getStr("statusTanah");
    const notes = getStr("notes");

    if (!jenjang || !statusSekolah || !applicantName || !applicantPhone || !schoolName || !districtId || !address) {
      return NextResponse.json(
        { error: "Mohon lengkapi semua kolom wajib (Nama Pemohon, No. HP, Nama Sekolah, Jenjang, Status, Kecamatan, dan Alamat)." },
        { status: 400 }
      );
    }

    if (statusSekolah === "SWASTA" && !foundationName) {
      return NextResponse.json(
        { error: "Untuk satuan pendidikan Swasta, Nama Yayasan / Badan Penyelenggara wajib diisi." },
        { status: 400 }
      );
    }

    const trackingCode = generateTrackingCode();

    // Process uploaded files
    const uploadedDocs: {
      docType: string;
      docLabel: string;
      fileName: string;
      fileUrl: string;
      fileSize: number;
    }[] = [];

    const uploadDir = path.join(
      process.cwd(),
      "public",
      "uploads",
      "permohonan",
      trackingCode
    );

    for (const docMeta of APPLICATION_DOC_TYPES) {
      const file = formData.get(`file_${docMeta.key}`);
      if (file && file instanceof File && file.size > 0) {
        if (file.size > MAX_FILE_BYTES) {
          return NextResponse.json(
            { error: `File "${docMeta.label}" melebihi batas maksimal 10 MB.` },
            { status: 400 }
          );
        }
        const ext = path.extname(file.name).toLowerCase() || ".pdf";
        if (!ALLOWED_EXT.has(ext)) {
          return NextResponse.json(
            { error: `Format file "${docMeta.label}" harus PDF, JPG, atau PNG.` },
            { status: 400 }
          );
        }

        const safeBase = file.name
          .replace(ext, "")
          .replace(/[^a-zA-Z0-9_-]+/g, "_")
          .slice(0, 40);
        const savedName = `${docMeta.key}_${safeBase}${ext}`;
        const buf = Buffer.from(await file.arrayBuffer());

        const driveRes = await uploadToGoogleDrive({
          buffer: buf,
          fileName: savedName,
          mimeType: file.type || "application/pdf",
          folderName: buildDriveFolderName({
            schoolName,
            foundationName: statusSekolah === "SWASTA" ? foundationName : "",
            trackingCode,
          }),
        });

        let finalUrl = `/uploads/permohonan/${trackingCode}/${savedName}`;
        if (driveRes) {
          finalUrl = driveRes.fileUrl;
        } else {
          await mkdir(uploadDir, { recursive: true });
          await writeFile(path.join(uploadDir, savedName), buf);
        }

        uploadedDocs.push({
          docType: docMeta.key,
          docLabel:
            docMeta.key === "SURAT_KEPEMILIKAN_TANAH" && statusTanah
              ? `${docMeta.label} (${statusTanah})`
              : docMeta.label,
          fileName: file.name,
          fileUrl: finalUrl,
          fileSize: file.size,
        });
      }
    }

    const application = await prisma.permitApplication.create({
      data: {
        trackingCode,
        jenisSk,
        tipePermohonan,
        jenjang,
        subJenjang,
        statusSekolah,
        applicantName,
        applicantPosition,
        applicantPhone,
        applicantEmail,
        applicantNik,
        applicantNpwp,
        schoolName,
        npsn,
        principalName,
        districtId,
        village,
        address,
        foundationName: statusSekolah === "SWASTA" ? foundationName : "",
        aktaNotarisNo: statusSekolah === "SWASTA" ? aktaNotarisNo : "",
        aktaNotarisDate: statusSekolah === "SWASTA" ? aktaNotarisDate : "",
        notarisName: statusSekolah === "SWASTA" ? notarisName : "",
        skKemenkumhamNo: statusSekolah === "SWASTA" ? skKemenkumhamNo : "",
        skKemenkumhamDate: statusSekolah === "SWASTA" ? skKemenkumhamDate : "",
        ketuaYayasan: statusSekolah === "SWASTA" ? ketuaYayasan : "",
        suratPermohonanNo,
        suratPermohonanDate,
        rekomendasiCamatNo,
        rekomendasiKadesNo,
        rekomendasiUptPpdmNo,
        nibNo,
        notes,
        status: "DIAJUKAN",
        documents: {
          create: uploadedDocs,
        },
      },
      include: {
        district: true,
        documents: true,
      },
    });

    return NextResponse.json({ application, trackingCode }, { status: 201 });
  } catch (err) {
    console.error("Create permohonan error:", err);
    return NextResponse.json(
      { error: "Gagal mengirim permohonan SK. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
