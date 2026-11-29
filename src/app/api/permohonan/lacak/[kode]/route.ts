import { NextResponse } from "next/server";
import path from "path";
import { mkdir, writeFile } from "fs/promises";
import { prisma } from "@/lib/prisma";
import { buildDriveFolderName, uploadToGoogleDrive } from "@/lib/gdrive";

export const maxDuration = 60;

const ALLOWED_EXT = new Set([".pdf", ".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif", ".doc", ".docx", ".xls", ".xlsx"]);
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10MB

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ kode: string }> }
) {
  const { kode } = await params;
  const query = decodeURIComponent(kode).trim().toUpperCase();

  const application = await prisma.permitApplication.findFirst({
    where: {
      trackingCode: query,
    },
    include: {
      district: true,
      documents: { orderBy: { createdAt: "desc" } },
      skDocument: {
        select: {
          id: true,
          skNumber: true,
          verificationCode: true,
          workflowStatus: true,
          issuedDate: true,
          validUntil: true,
        },
      },
    },
  });

  if (!application) {
    return NextResponse.json(
      { error: "Kode registrasi permohonan tidak ditemukan." },
      { status: 404 }
    );
  }

  return NextResponse.json({ application });
}

// Public endpoint for applicant to upload revised/supplemental file when status === PERBAIKAN
export async function POST(
  req: Request,
  { params }: { params: Promise<{ kode: string }> }
) {
  const { kode } = await params;
  const query = decodeURIComponent(kode).trim().toUpperCase();

  const application = await prisma.permitApplication.findUnique({
    where: { trackingCode: query },
  });

  if (!application) {
    return NextResponse.json({ error: "Permohonan tidak ditemukan." }, { status: 404 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const docType = String(formData.get("docType") || "LAINNYA").trim();
    const docLabel = String(formData.get("docLabel") || "Berkas Perbaikan / Tambahan").trim();
    const applicantNote = String(formData.get("applicantNote") || "").trim();

    if (!file || !(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "Pilih file berkas terlebih dahulu." }, { status: 400 });
    }
    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json({ error: "Ukuran file maksimal 10 MB." }, { status: 400 });
    }
    const ext = path.extname(file.name).toLowerCase() || ".pdf";
    if (!ALLOWED_EXT.has(ext)) {
      return NextResponse.json({ error: "Format file harus PDF, JPG, atau PNG." }, { status: 400 });
    }

    const uploadDir = path.join(
      process.cwd(),
      "public",
      "uploads",
      "permohonan",
      application.trackingCode
    );
    const safeBase = file.name
      .replace(ext, "")
      .replace(/[^a-zA-Z0-9_-]+/g, "_")
      .slice(0, 40);
    const savedName = `REVISI_${Date.now()}_${safeBase}${ext}`;
    const buf = Buffer.from(await file.arrayBuffer());

    const driveRes = await uploadToGoogleDrive({
      buffer: buf,
      fileName: savedName,
      mimeType: file.type || "application/pdf",
      folderName: buildDriveFolderName({
        schoolName: application.schoolName,
        foundationName: application.foundationName,
        trackingCode: application.trackingCode,
      }),
    });

    let finalUrl = `/uploads/permohonan/${application.trackingCode}/${savedName}`;
    if (driveRes) {
      finalUrl = driveRes.fileUrl;
    } else {
      await mkdir(uploadDir, { recursive: true });
      await writeFile(path.join(uploadDir, savedName), buf);
    }

    await prisma.applicationDocument.create({
      data: {
        applicationId: application.id,
        docType,
        docLabel,
        fileName: file.name,
        fileUrl: finalUrl,
        fileSize: file.size,
      },
    });

    const updated = await prisma.permitApplication.update({
      where: { id: application.id },
      data: {
        status: "DIAJUKAN",
        notes: applicantNote
          ? `${application.notes ? application.notes + "\n" : ""}[Perbaikan Pemohon]: ${applicantNote}`
          : application.notes,
      },
      include: {
        district: true,
        documents: { orderBy: { createdAt: "desc" } },
        skDocument: {
          select: {
            id: true,
            skNumber: true,
            verificationCode: true,
            workflowStatus: true,
            issuedDate: true,
            validUntil: true,
          },
        },
      },
    });

    return NextResponse.json({ application: updated });
  } catch (err) {
    console.error("Upload revision error:", err);
    return NextResponse.json({ error: "Gagal mengunggah berkas perbaikan." }, { status: 500 });
  }
}
