import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const document = await prisma.skDocument.findUnique({
    where: { id },
    include: {
      school: { include: { district: true, foundation: true } },
      signatory: true,
      createdBy: { select: { id: true, name: true, role: true } },
      verifiedBy: { select: { id: true, name: true, role: true } },
      approvedBy: { select: { id: true, name: true, role: true } },
      auditLogs: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!document) {
    return NextResponse.json({ error: "Dokumen SK tidak ditemukan." }, { status: 404 });
  }

  const setting = await prisma.appSetting.findUnique({ where: { id: "default" } });
  return NextResponse.json({ document, setting });
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  try {
    const body = await req.json();

    const existingNumber = await prisma.skDocument.findFirst({
      where: { skNumber: body.skNumber, NOT: { id } },
    });
    if (existingNumber) {
      return NextResponse.json(
        { error: `Nomor SK "${body.skNumber}" sudah digunakan oleh dokumen lain.` },
        { status: 409 }
      );
    }

    const updated = await prisma.skDocument.update({
      where: { id },
      data: {
        schoolId: body.schoolId,
        signatoryId: body.signatoryId,
        jenisSk: body.jenisSk,
        tipePermohonan: body.tipePermohonan,
        skNumber: body.skNumber,
        tentang: body.tentang,
        issuedDate: new Date(body.issuedDate),
        validFrom: new Date(body.validFrom),
        validUntil: body.validUntil ? new Date(body.validUntil) : null,
        suratPermohonanNo: body.suratPermohonanNo || "",
        suratPermohonanDate: body.suratPermohonanDate || "",
        beritaAcaraNo: body.beritaAcaraNo || "",
        beritaAcaraDate: body.beritaAcaraDate || "",
        menimbangJson: JSON.stringify(body.menimbang || []),
        mengingatJson: JSON.stringify(body.mengingat || []),
        memperhatikanJson: JSON.stringify(body.memperhatikan || []),
        diktumJson: JSON.stringify(body.diktum || []),
        tembusanJson: JSON.stringify(body.tembusan || []),
        paperSize: body.paperSize || "F4",
      },
      include: {
        school: { include: { district: true, foundation: true } },
        signatory: true,
      },
    });

    await prisma.skAuditLog.create({
      data: {
        skDocumentId: id,
        actorId: user.id,
        actorName: user.name,
        action: "UPDATED",
        notes: "Memperbarui data dan redaksi SK",
      },
    });

    return NextResponse.json({ document: updated });
  } catch (err) {
    console.error("Update SK error:", err);
    return NextResponse.json({ error: "Gagal memperbarui dokumen SK." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  try {
    await prisma.skDocument.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete SK error:", err);
    return NextResponse.json({ error: "Gagal menghapus SK." }, { status: 500 });
  }
}
