import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const foundations = await prisma.foundation.findMany({
    include: { _count: { select: { schools: true } } },
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ foundations });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    if (!body.name) {
      return NextResponse.json({ error: "Nama yayasan wajib diisi." }, { status: 400 });
    }
    const foundation = await prisma.foundation.create({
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
    return NextResponse.json({ foundation }, { status: 201 });
  } catch (err) {
    console.error("Create foundation error:", err);
    return NextResponse.json({ error: "Gagal menambah yayasan." }, { status: 500 });
  }
}
