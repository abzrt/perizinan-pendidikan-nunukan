import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const school = await prisma.school.findUnique({
    where: { id },
    include: {
      district: true,
      foundation: true,
      skDocuments: {
        include: { signatory: true },
        orderBy: { issuedDate: "desc" },
      },
    },
  });
  if (!school) return NextResponse.json({ error: "Sekolah tidak ditemukan." }, { status: 404 });
  return NextResponse.json({ school });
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
    const school = await prisma.school.update({
      where: { id },
      data: {
        npsn: body.npsn || "",
        name: body.name,
        jenjang: body.jenjang,
        subJenjang: body.subJenjang || body.jenjang,
        statusSekolah: body.statusSekolah,
        foundationId: body.statusSekolah === "SWASTA" ? body.foundationId || null : null,
        districtId: Number(body.districtId),
        village: body.village || "",
        address: body.address || "-",
        principalName: body.principalName || "",
        phone: body.phone || "",
        email: body.email || "",
      },
      include: { district: true, foundation: true },
    });
    return NextResponse.json({ school });
  } catch (err) {
    console.error("Update school error:", err);
    return NextResponse.json({ error: "Gagal memperbarui satuan pendidikan." }, { status: 500 });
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
    await prisma.school.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete school error:", err);
    return NextResponse.json({ error: "Gagal menghapus satuan pendidikan." }, { status: 500 });
  }
}
