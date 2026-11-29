import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const application = await prisma.permitApplication.findUnique({
    where: { id },
    include: {
      district: true,
      documents: { orderBy: { createdAt: "desc" } },
      skDocument: {
        select: { id: true, skNumber: true, workflowStatus: true, verificationCode: true },
      },
    },
  });

  if (!application) {
    return NextResponse.json({ error: "Permohonan tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({ application });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  try {
    const body = await req.json();
    const updated = await prisma.permitApplication.update({
      where: { id },
      data: {
        status: body.status,
        adminNotes: body.adminNotes !== undefined ? String(body.adminNotes) : undefined,
      },
      include: {
        district: true,
        documents: true,
        skDocument: {
          select: { id: true, skNumber: true, workflowStatus: true, verificationCode: true },
        },
      },
    });
    return NextResponse.json({ application: updated });
  } catch (err) {
    console.error("Update permohonan error:", err);
    return NextResponse.json({ error: "Gagal memperbarui status permohonan." }, { status: 500 });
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
    await prisma.permitApplication.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete permohonan error:", err);
    return NextResponse.json({ error: "Gagal menghapus permohonan." }, { status: 500 });
  }
}
