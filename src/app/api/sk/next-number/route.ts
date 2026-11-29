import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatSkNumber } from "@/lib/sk-engine";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const jenisSk = searchParams.get("jenisSk") || "OPERASIONAL";
  const jenjang = searchParams.get("jenjang") || "SD";
  const statusSekolah = searchParams.get("statusSekolah") || "SWASTA";
  const issuedDateStr = searchParams.get("issuedDate") || new Date().toISOString();

  const issuedDate = new Date(issuedDateStr);
  const year = Number.isNaN(issuedDate.getTime()) ? new Date().getFullYear() : issuedDate.getFullYear();

  const [setting, tpl, lastDoc] = await Promise.all([
    prisma.appSetting.findUnique({ where: { id: "default" } }),
    prisma.skTemplate.findUnique({
      where: {
        jenisSk_jenjang_statusSekolah: { jenisSk, jenjang, statusSekolah },
      },
    }),
    prisma.skDocument.findFirst({
      where: { sequenceYear: year },
      orderBy: { sequenceNumber: "desc" },
    }),
  ]);

  let seq = (lastDoc?.sequenceNumber || 0) + 1;
  let candidate = "";
  for (let i = 0; i < 20; i++) {
    candidate = formatSkNumber({
      pattern:
        setting?.numberFormatPattern ||
        "{kode}/{urut}/Disdik-{bidang}/{romawi}/{tahun}",
      classificationCode: tpl?.classificationCode || "400.3.5",
      bidangCode: tpl?.bidangCode || "DISDIK",
      sequenceNumber: seq,
      issuedDate,
    });
    const exists = await prisma.skDocument.findUnique({ where: { skNumber: candidate } });
    if (!exists) break;
    seq += 1;
  }

  return NextResponse.json({ skNumber: candidate, sequenceNumber: seq, year });
}
