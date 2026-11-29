import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ kode: string }> }
) {
  const { kode } = await params;
  const query = decodeURIComponent(kode).trim();

  const doc = await prisma.skDocument.findFirst({
    where: {
      OR: [{ verificationCode: query }, { skNumber: query }],
    },
    include: {
      school: { include: { district: true, foundation: true } },
      signatory: true,
    },
  });

  if (!doc) {
    return NextResponse.json(
      { valid: false, error: "Nomor SK atau kode verifikasi tidak terdaftar pada sistem Dinas Pendidikan Kabupaten Nunukan." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    valid: doc.workflowStatus === "TERBIT",
    document: {
      id: doc.id,
      skNumber: doc.skNumber,
      verificationCode: doc.verificationCode,
      jenisSk: doc.jenisSk,
      tipePermohonan: doc.tipePermohonan,
      tentang: doc.tentang,
      issuedDate: doc.issuedDate,
      validFrom: doc.validFrom,
      validUntil: doc.validUntil,
      workflowStatus: doc.workflowStatus,
      school: {
        name: doc.school.name,
        npsn: doc.school.npsn,
        jenjang: doc.school.jenjang,
        subJenjang: doc.school.subJenjang,
        statusSekolah: doc.school.statusSekolah,
        address: doc.school.address,
        village: doc.school.village,
        districtName: doc.school.district.name,
        foundationName: doc.school.foundation?.name || null,
      },
      signatory: {
        name: doc.signatory.name,
        nip: doc.signatory.nip,
        jabatan: doc.signatory.jabatan,
      },
    },
  });
}
