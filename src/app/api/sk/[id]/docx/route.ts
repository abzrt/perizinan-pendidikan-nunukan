import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateSkDocxBuffer } from "@/lib/docx-generator";
import { DiktumItem, safeJsonParse } from "@/lib/constants";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const [doc, setting] = await Promise.all([
      prisma.skDocument.findUnique({
        where: { id },
        include: {
          school: { include: { district: true, foundation: true } },
          signatory: true,
        },
      }),
      prisma.appSetting.findUnique({ where: { id: "default" } }),
    ]);

    if (!doc) {
      return NextResponse.json({ error: "SK tidak ditemukan." }, { status: 404 });
    }

    const origin = new URL(req.url).origin;
    const verifyUrl = `${origin}/verifikasi/${doc.verificationCode}`;

    const buffer = await generateSkDocxBuffer({
      setting: {
        kopLine1: setting?.kopLine1 || "PEMERINTAH KABUPATEN NUNUKAN",
        kopLine2: setting?.kopLine2 || "DINAS PENDIDIKAN",
        kopAddress:
          setting?.kopAddress ||
          "Jalan Ujang Dewa Sedadap, Kecamatan Nunukan Selatan, Kabupaten Nunukan, Kalimantan Utara 77482",
        kopContact:
          setting?.kopContact ||
          "Telp. (0556) 21034  |  Pos-el: disdik@nunukankab.go.id",
        cityName: setting?.cityName || "Nunukan",
      },
      skNumber: doc.skNumber,
      tentang: doc.tentang,
      jenisSk: doc.jenisSk,
      issuedDate: doc.issuedDate,
      validFrom: doc.validFrom,
      validUntil: doc.validUntil,
      paperSize: doc.paperSize,
      verificationCode: doc.verificationCode,
      verifyUrl,
      school: {
        name: doc.school.name,
        npsn: doc.school.npsn,
        jenjang: doc.school.jenjang,
        subJenjang: doc.school.subJenjang,
        statusSekolah: doc.school.statusSekolah,
        address: doc.school.address,
        village: doc.school.village,
        districtName: doc.school.district.name,
        principalName: doc.school.principalName,
        foundationName: doc.school.foundation?.name,
        aktaNotarisNo: doc.school.foundation?.aktaNotarisNo,
        skKemenkumhamNo: doc.school.foundation?.skKemenkumhamNo,
      },
      signatory: {
        name: doc.signatory.name,
        nip: doc.signatory.nip,
        pangkatGolongan: doc.signatory.pangkatGolongan,
        jabatan: doc.signatory.jabatan,
      },
      menimbang: safeJsonParse<string[]>(doc.menimbangJson, []),
      mengingat: safeJsonParse<string[]>(doc.mengingatJson, []),
      memperhatikan: safeJsonParse<string[]>(doc.memperhatikanJson, []),
      diktum: safeJsonParse<DiktumItem[]>(doc.diktumJson, []),
      tembusan: safeJsonParse<string[]>(doc.tembusanJson, []),
    });

    const safeName = `SK_${doc.jenisSk}_${doc.school.name.replace(/[^a-zA-Z0-9]+/g, "_")}.docx`;

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${safeName}"`,
      },
    });
  } catch (err) {
    console.error("DOCX export error:", err);
    return NextResponse.json({ error: "Gagal membuat file DOCX." }, { status: 500 });
  }
}
