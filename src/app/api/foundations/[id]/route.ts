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
    const foundation = await prisma.foundation.update({
      where: { id },
      data: {
        name: body.name,
        aktaNotarisNo: body.aktaNotarisNo || "",
        aktaNotarisDate: body.aktaNotarisDate || "",
        notarisName: body.notarisName || "",
        skKemenkumhamNo: body.skKemenkumhamNo || "",
        skKemenkumhamDate: body.skKemenkumhamDate || "",
        ketuaName: body.ketuaName || "",
        phone: body.phone || "",
        address: body.address || "",
      },
    });
    return NextResponse.json({ foundation });
  } catch (err) {
    console.error("Update foundation error:", err);
    return NextResponse.json({ error: "Gagal memperbarui yayasan." }, { status: 500 });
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
    await prisma.foundation.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete foundation error:", err);
    return NextResponse.json({ error: "Gagal menghapus yayasan." }, { status: 500 });
  }
}
