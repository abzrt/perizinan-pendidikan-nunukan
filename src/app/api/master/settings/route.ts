import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const setting = await prisma.appSetting.findUnique({ where: { id: "default" } });
  return NextResponse.json({ setting });
}

export async function PUT(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const setting = await prisma.appSetting.upsert({
      where: { id: "default" },
      update: {
        kopLine1: body.kopLine1,
        kopLine2: body.kopLine2,
        kopAddress: body.kopAddress,
        kopContact: body.kopContact,
        defaultPaperSize: body.defaultPaperSize || "F4",
        numberFormatPattern: body.numberFormatPattern,
        cityName: body.cityName || "Nunukan",
      },
      create: {
        id: "default",
        kopLine1: body.kopLine1 || "PEMERINTAH KABUPATEN NUNUKAN",
        kopLine2: body.kopLine2 || "DINAS PENDIDIKAN",
        kopAddress: body.kopAddress || "",
        kopContact: body.kopContact || "",
        defaultPaperSize: body.defaultPaperSize || "F4",
        numberFormatPattern:
          body.numberFormatPattern || "{kode}/{urut}/Disdik-{bidang}/{romawi}/{tahun}",
        cityName: body.cityName || "Nunukan",
      },
    });
    return NextResponse.json({ setting });
  } catch (err) {
    console.error("Update settings error:", err);
    return NextResponse.json({ error: "Gagal menyimpan pengaturan." }, { status: 500 });
  }
}
