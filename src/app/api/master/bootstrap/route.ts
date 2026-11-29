import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [setting, districts, signatories, templates, foundations, schools] =
      await Promise.all([
        prisma.appSetting.findUnique({ where: { id: "default" } }),
        prisma.district.findMany({ orderBy: { name: "asc" } }),
        prisma.signatory.findMany({
          where: { isActive: true },
          orderBy: [{ isDefault: "desc" }, { name: "asc" }],
        }),
        prisma.skTemplate.findMany({
          orderBy: [{ jenisSk: "asc" }, { jenjang: "asc" }, { statusSekolah: "asc" }],
        }),
        prisma.foundation.findMany({ orderBy: { name: "asc" } }),
        prisma.school.findMany({
          include: { district: true, foundation: true },
          orderBy: { name: "asc" },
        }),
      ]);

    return NextResponse.json({
      setting,
      districts,
      signatories,
      templates,
      foundations,
      schools,
    });
  } catch (err) {
    console.error("Bootstrap error:", err);
    return NextResponse.json({ error: "Gagal memuat data master." }, { status: 500 });
  }
}
