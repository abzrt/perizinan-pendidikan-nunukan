import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  try {
    const body = await req.json();
    if (body.isDefault) {
      await prisma.signatory.updateMany({ data: { isDefault: false } });
    }
    const signatory = await prisma.signatory.update({
      where: { id },
      data: {
        name: body.name,
        nip: body.nip,
        pangkatGolongan: body.pangkatGolongan,
        jabatan: body.jabatan,
        isDefault: Boolean(body.isDefault),
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
      },
    });
    return NextResponse.json({ signatory });
  } catch (err) {
    console.error("Update signatory error:", err);
    return NextResponse.json({ error: "Gagal memperbarui pejabat." }, { status: 500 });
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
    const count = await prisma.skDocument.count({ where: { signatoryId: id } });
    if (count > 0) {
      await prisma.signatory.update({ where: { id }, data: { isActive: false } });
      return NextResponse.json({ ok: true, archived: true });
    }
    await prisma.signatory.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete signatory error:", err);
    return NextResponse.json({ error: "Gagal menghapus pejabat." }, { status: 500 });
  }
}
