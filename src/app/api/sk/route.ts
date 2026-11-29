import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { formatSkNumber, generateVerificationCode } from "@/lib/sk-engine";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search")?.trim() || "";
  const jenisSk = searchParams.get("jenisSk") || "";
  const jenjang = searchParams.get("jenjang") || "";
  const statusSekolah = searchParams.get("statusSekolah") || "";
  const workflowStatus = searchParams.get("workflowStatus") || "";
  const districtId = searchParams.get("districtId") || "";

  const where: Record<string, unknown> = {};
  if (jenisSk && jenisSk !== "ALL") where.jenisSk = jenisSk;
  if (workflowStatus && workflowStatus !== "ALL") where.workflowStatus = workflowStatus;

  const schoolWhere: Record<string, unknown> = {};
  if (jenjang && jenjang !== "ALL") schoolWhere.jenjang = jenjang;
  if (statusSekolah && statusSekolah !== "ALL") schoolWhere.statusSekolah = statusSekolah;
  if (districtId && districtId !== "ALL") schoolWhere.districtId = Number(districtId);
  if (Object.keys(schoolWhere).length > 0) {
    where.school = schoolWhere;
  }

  if (search) {
    where.OR = [
      { skNumber: { contains: search } },
      { tentang: { contains: search } },
      { verificationCode: { contains: search } },
      { school: { name: { contains: search } } },
      { school: { npsn: { contains: search } } },
    ];
  }

  const documents = await prisma.skDocument.findMany({
    where,
    include: {
      school: { include: { district: true, foundation: true } },
      signatory: true,
      createdBy: { select: { id: true, name: true, role: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ documents });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();

    if (!body.schoolId || !body.signatoryId || !body.jenisSk) {
      return NextResponse.json(
        { error: "Satuan pendidikan, jenis SK, dan pejabat penandatangan wajib dipilih." },
        { status: 400 }
      );
    }

    const issuedDate = body.issuedDate ? new Date(body.issuedDate) : new Date();
    const validFrom = body.validFrom ? new Date(body.validFrom) : issuedDate;
    const validUntil = body.validUntil ? new Date(body.validUntil) : null;
    const year = issuedDate.getFullYear();

    // Auto sequence if skNumber empty or calculate next sequence
    const lastDoc = await prisma.skDocument.findFirst({
      where: { sequenceYear: year },
      orderBy: { sequenceNumber: "desc" },
    });
    const nextSeq = (lastDoc?.sequenceNumber || 0) + 1;

    const setting = await prisma.appSetting.findUnique({ where: { id: "default" } });
    const school = await prisma.school.findUnique({ where: { id: body.schoolId } });
    const tpl = school
      ? await prisma.skTemplate.findUnique({
          where: {
            jenisSk_jenjang_statusSekolah: {
              jenisSk: body.jenisSk,
              jenjang: school.jenjang,
              statusSekolah: school.statusSekolah,
            },
          },
        })
      : null;

    let skNumber = (body.skNumber || "").trim();
    if (!skNumber) {
      skNumber = formatSkNumber({
        pattern:
          setting?.numberFormatPattern ||
          "{kode}/{urut}/Disdik-{bidang}/{romawi}/{tahun}",
        classificationCode: tpl?.classificationCode || "400.3.5",
        bidangCode: tpl?.bidangCode || "DISDIK",
        sequenceNumber: nextSeq,
        issuedDate,
      });
    }

    // Check uniqueness
    const existing = await prisma.skDocument.findUnique({ where: { skNumber } });
    if (existing) {
      return NextResponse.json(
        { error: `Nomor SK "${skNumber}" sudah digunakan. Silakan gunakan nomor lain atau klik Generate Nomor.` },
        { status: 409 }
      );
    }

    const verificationCode = generateVerificationCode(year);
    const workflowStatus =
      body.workflowStatus === "TERBIT" && ["SUPER_ADMIN", "PIMPINAN"].includes(user.role)
        ? "TERBIT"
        : body.workflowStatus === "VERIFIKASI"
        ? "VERIFIKASI"
        : "DRAFT";

    const doc = await prisma.skDocument.create({
      data: {
        schoolId: body.schoolId,
        templateId: tpl?.id || null,
        signatoryId: body.signatoryId,
        jenisSk: body.jenisSk,
        tipePermohonan: body.tipePermohonan || "BARU",
        skNumber,
        sequenceNumber: nextSeq,
        sequenceYear: year,
        verificationCode,
        tentang: body.tentang || "",
        issuedDate,
        validFrom,
        validUntil,
        suratPermohonanNo: body.suratPermohonanNo || "",
        suratPermohonanDate: body.suratPermohonanDate || "",
        beritaAcaraNo: body.beritaAcaraNo || "",
        beritaAcaraDate: body.beritaAcaraDate || "",
        menimbangJson: JSON.stringify(body.menimbang || []),
        mengingatJson: JSON.stringify(body.mengingat || []),
        memperhatikanJson: JSON.stringify(body.memperhatikan || []),
        diktumJson: JSON.stringify(body.diktum || []),
        tembusanJson: JSON.stringify(body.tembusan || []),
        paperSize: body.paperSize || setting?.defaultPaperSize || "F4",
        workflowStatus,
        createdById: user.id,
        approvedById: workflowStatus === "TERBIT" ? user.id : null,
      },
      include: {
        school: { include: { district: true, foundation: true } },
        signatory: true,
      },
    });

    await prisma.skAuditLog.create({
      data: {
        skDocumentId: doc.id,
        actorId: user.id,
        actorName: user.name,
        action: workflowStatus === "TERBIT" ? "CREATED_AND_ISSUED" : "CREATED",
        notes:
          workflowStatus === "TERBIT"
            ? `SK dibuat dan langsung diterbitkan oleh ${user.name}`
            : `SK dibuat dengan status ${workflowStatus}`,
      },
    });

    if (body.applicationId) {
      await prisma.permitApplication.updateMany({
        where: { id: String(body.applicationId) },
        data: {
          skDocumentId: doc.id,
          status: workflowStatus === "TERBIT" ? "SELESAI" : "PROSES_SK",
        },
      });
    }

    return NextResponse.json({ document: doc }, { status: 201 });
  } catch (err) {
    console.error("Create SK error:", err);
    return NextResponse.json({ error: "Gagal menyimpan SK." }, { status: 500 });
  }
}
