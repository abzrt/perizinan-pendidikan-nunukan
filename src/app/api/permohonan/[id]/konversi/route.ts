import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  try {
    const app = await prisma.permitApplication.findUnique({
      where: { id },
      include: { district: true },
    });

    if (!app) {
      return NextResponse.json({ error: "Permohonan tidak ditemukan." }, { status: 404 });
    }

    // 1. Find or create Foundation (if Swasta)
    let foundationId: string | null = null;
    if (app.statusSekolah === "SWASTA" && app.foundationName) {
      let existingFoundation = await prisma.foundation.findFirst({
        where: { name: app.foundationName },
      });
      if (!existingFoundation) {
        existingFoundation = await prisma.foundation.create({
          data: {
            name: app.foundationName,
            aktaNotarisNo: app.aktaNotarisNo,
            aktaNotarisDate: app.aktaNotarisDate,
            notarisName: app.notarisName,
            skKemenkumhamNo: app.skKemenkumhamNo,
            skKemenkumhamDate: app.skKemenkumhamDate,
            ketuaName: app.ketuaYayasan || app.applicantName,
            phone: app.applicantPhone,
            address: app.address,
          },
        });
      }
      foundationId = existingFoundation.id;
    }

    // 2. Find or create School
    let school = app.npsn
      ? await prisma.school.findFirst({ where: { npsn: app.npsn } })
      : null;

    if (!school) {
      school = await prisma.school.findFirst({
        where: { name: app.schoolName, districtId: app.districtId },
      });
    }

    if (!school) {
      school = await prisma.school.create({
        data: {
          npsn: app.npsn,
          name: app.schoolName,
          jenjang: app.jenjang,
          subJenjang: app.subJenjang || app.jenjang,
          statusSekolah: app.statusSekolah,
          foundationId,
          districtId: app.districtId,
          village: app.village,
          address: app.address,
          principalName: app.principalName,
          phone: app.applicantPhone,
          email: app.applicantEmail,
        },
      });
    }

    // 3. Mark application as PROSES_SK
    await prisma.permitApplication.update({
      where: { id: app.id },
      data: {
        status: "PROSES_SK",
        adminNotes:
          app.adminNotes ||
          "Berkas dinyatakan lengkap. Draft SK sedang disusun oleh petugas Dinas Pendidikan.",
      },
    });

    return NextResponse.json({
      schoolId: school.id,
      applicationId: app.id,
      redirectUrl: `/sk/buat?applicationId=${app.id}&schoolId=${school.id}`,
    });
  } catch (err) {
    console.error("Convert permohonan error:", err);
    return NextResponse.json(
      { error: "Gagal mengonversi permohonan menjadi draft SK." },
      { status: 500 }
    );
  }
}
