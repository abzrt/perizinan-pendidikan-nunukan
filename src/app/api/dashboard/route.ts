import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { daysUntil } from "@/lib/constants";

export async function GET() {
  try {
    const [documents, schools, districts, pendingApplications] = await Promise.all([
      prisma.skDocument.findMany({
        include: {
          school: { include: { district: true, foundation: true } },
          signatory: true,
        },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.school.findMany({ include: { district: true } }),
      prisma.district.findMany({ orderBy: { name: "asc" } }),
      prisma.permitApplication.count({
        where: { status: { in: ["DIAJUKAN", "DIPERIKSA"] } },
      }),
    ]);

    const totalSk = documents.length;
    const terbitCount = documents.filter((d) => d.workflowStatus === "TERBIT").length;
    const pendingCount = documents.filter((d) =>
      ["VERIFIKASI", "PERSETUJUAN", "REVISI"].includes(d.workflowStatus)
    ).length;
    const draftCount = documents.filter((d) => d.workflowStatus === "DRAFT").length;

    const expiringSoon = documents
      .filter((d) => {
        if (d.workflowStatus !== "TERBIT" || !d.validUntil) return false;
        const diff = daysUntil(d.validUntil);
        return diff !== null && diff <= 90;
      })
      .map((d) => ({
        id: d.id,
        skNumber: d.skNumber,
        schoolName: d.school.name,
        jenjang: d.school.jenjang,
        districtName: d.school.district.name,
        validUntil: d.validUntil,
        daysLeft: daysUntil(d.validUntil),
      }))
      .sort((a, b) => (a.daysLeft ?? 999) - (b.daysLeft ?? 999));

    const jenjangKeys = ["PAUD", "TK", "SD", "SMP"];
    const byJenjang = jenjangKeys.map((j) => {
      const sList = schools.filter((s) => s.jenjang === j);
      const skList = documents.filter((d) => d.school.jenjang === j);
      return {
        jenjang: j,
        negeri: sList.filter((s) => s.statusSekolah === "NEGERI").length,
        swasta: sList.filter((s) => s.statusSekolah === "SWASTA").length,
        totalSchools: sList.length,
        totalSk: skList.length,
        terbitSk: skList.filter((d) => d.workflowStatus === "TERBIT").length,
      };
    });

    const byDistrict = districts
      .map((dist) => ({
        id: dist.id,
        name: dist.name,
        schools: schools.filter((s) => s.districtId === dist.id).length,
        skCount: documents.filter((d) => d.school.districtId === dist.id).length,
      }))
      .filter((x) => x.schools > 0 || x.skCount > 0)
      .sort((a, b) => b.schools - a.schools);

    const actionQueue = documents
      .filter((d) => ["VERIFIKASI", "PERSETUJUAN", "REVISI", "DRAFT"].includes(d.workflowStatus))
      .slice(0, 6);

    return NextResponse.json({
      kpi: {
        totalSk,
        terbitCount,
        pendingCount,
        draftCount,
        totalSchools: schools.length,
        expiringCount: expiringSoon.length,
        pendingApplications,
      },
      byJenjang,
      byDistrict,
      expiringSoon,
      actionQueue,
      recentDocuments: documents.slice(0, 8),
    });
  } catch (err) {
    console.error("Dashboard error:", err);
    return NextResponse.json({ error: "Gagal memuat data dasbor." }, { status: 500 });
  }
}
