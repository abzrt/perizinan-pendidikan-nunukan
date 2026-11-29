import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search")?.trim() || "";
  const jenjang = searchParams.get("jenjang") || "";
  const statusSekolah = searchParams.get("statusSekolah") || "";
  const districtId = searchParams.get("districtId") || "";

  const where: Record<string, unknown> = {};
  if (jenjang && jenjang !== "ALL") where.jenjang = jenjang;
  if (statusSekolah && statusSekolah !== "ALL") where.statusSekolah = statusSekolah;
  if (districtId && districtId !== "ALL") where.districtId = Number(districtId);
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { npsn: { contains: search } },
      { address: { contains: search } },
    ];
  }

  const schools = await prisma.school.findMany({
    where,
    include: {
      district: true,
      foundation: true,
      skDocuments: {
        select: {
          id: true,
          jenisSk: true,
          skNumber: true,
          workflowStatus: true,
          issuedDate: true,
          validUntil: true,
        },
        orderBy: { issuedDate: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ schools });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    if (!body.name || !body.jenjang || !body.statusSekolah || !body.districtId) {
      return NextResponse.json(
        { error: "Nama sekolah, jenjang, status, dan kecamatan wajib diisi." },
        { status: 400 }
      );
    }

    let foundationId: string | null = body.foundationId || null;

    if (body.statusSekolah === "SWASTA" && body.newFoundation?.name) {
      const f = await prisma.foundation.create({
        data: {
          name: body.newFoundation.name,
          aktaNotarisNo: body.newFoundation.aktaNotarisNo || "",
          aktaNotarisDate: body.newFoundation.aktaNotarisDate || "",
          notarisName: body.newFoundation.notarisName || "",
          skKemenkumhamNo: body.newFoundation.skKemenkumhamNo || "",
          skKemenkumhamDate: body.newFoundation.skKemenkumhamDate || "",
          ketuaName: body.newFoundation.ketuaName || "",
          phone: body.newFoundation.phone || "",
          address: body.newFoundation.address || "",
        },
      });
      foundationId = f.id;
    }

    const school = await prisma.school.create({
      data: {
        npsn: body.npsn || "",
        name: body.name,
        jenjang: body.jenjang,
        subJenjang: body.subJenjang || body.jenjang,
        statusSekolah: body.statusSekolah,
        foundationId: body.statusSekolah === "SWASTA" ? foundationId : null,
        districtId: Number(body.districtId),
        village: body.village || "",
        address: body.address || "-",
        principalName: body.principalName || "",
        phone: body.phone || "",
        email: body.email || "",
      },
      include: { district: true, foundation: true },
    });

    return NextResponse.json({ school }, { status: 201 });
  } catch (err) {
    console.error("Create school error:", err);
    return NextResponse.json({ error: "Gagal menambahkan satuan pendidikan." }, { status: 500 });
  }
}
