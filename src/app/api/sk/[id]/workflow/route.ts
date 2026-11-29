import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, canApproveSk, canVerifySk } from "@/lib/auth";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  try {
    const { action, notes = "" } = await req.json();

    const doc = await prisma.skDocument.findUnique({ where: { id } });
    if (!doc) {
      return NextResponse.json({ error: "Dokumen SK tidak ditemukan." }, { status: 404 });
    }

    let nextStatus = doc.workflowStatus;
    const updateData: Record<string, unknown> = {};
    let logNotes = notes;

    switch (action) {
      case "SUBMIT_VERIFY":
        nextStatus = "VERIFIKASI";
        updateData.revisionNotes = "";
        logNotes = notes || "Mengajukan draft SK ke Verifikator";
        break;

      case "REQUEST_REVISION":
        if (!canVerifySk(user.role) && !canApproveSk(user.role)) {
          return NextResponse.json({ error: "Anda tidak memiliki hak meminta revisi." }, { status: 403 });
        }
        nextStatus = "REVISI";
        updateData.revisionNotes = notes || "Mohon periksa kembali kelengkapan redaksi & data sekolah.";
        logNotes = `Dikembalikan untuk revisi: ${updateData.revisionNotes}`;
        break;

      case "VERIFY_APPROVE":
        if (!canVerifySk(user.role)) {
          return NextResponse.json({ error: "Hanya Verifikator atau Super Admin yang dapat memverifikasi." }, { status: 403 });
        }
        nextStatus = "PERSETUJUAN";
        updateData.verifiedById = user.id;
        updateData.revisionNotes = "";
        logNotes = notes || "Lolos verifikasi bidang, diteruskan ke Pimpinan untuk persetujuan final";
        break;

      case "APPROVE_ISSUE":
        if (!canApproveSk(user.role)) {
          return NextResponse.json({ error: "Hanya Pimpinan atau Super Admin yang dapat menerbitkan SK." }, { status: 403 });
        }
        nextStatus = "TERBIT";
        updateData.approvedById = user.id;
        updateData.revisionNotes = "";
        logNotes = notes || `Disetujui & diterbitkan resmi dengan Nomor ${doc.skNumber}`;
        break;

      case "REVOKE":
        if (!canApproveSk(user.role)) {
          return NextResponse.json({ error: "Hanya Pimpinan atau Super Admin yang dapat mencabut SK." }, { status: 403 });
        }
        nextStatus = "DICABUT";
        logNotes = notes || "SK dicabut secara resmi";
        break;

      default:
        return NextResponse.json({ error: "Aksi workflow tidak dikenali." }, { status: 400 });
    }

    updateData.workflowStatus = nextStatus;

    const updated = await prisma.skDocument.update({
      where: { id },
      data: updateData,
      include: {
        school: { include: { district: true, foundation: true } },
        signatory: true,
        auditLogs: { orderBy: { createdAt: "desc" } },
      },
    });

    if (nextStatus === "TERBIT") {
      await prisma.permitApplication.updateMany({
        where: { skDocumentId: id },
        data: {
          status: "SELESAI",
          adminNotes: `SK resmi telah diterbitkan dengan nomor ${doc.skNumber}.`,
        },
      });
    }

    await prisma.skAuditLog.create({
      data: {
        skDocumentId: id,
        actorId: user.id,
        actorName: user.name,
        action,
        notes: logNotes,
      },
    });

    const refreshed = await prisma.skDocument.findUnique({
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

    return NextResponse.json({ document: refreshed ?? updated });
  } catch (err) {
    console.error("Workflow error:", err);
    return NextResponse.json({ error: "Gagal mengubah status SK." }, { status: 500 });
  }
}
