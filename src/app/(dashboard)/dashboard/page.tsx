"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FileText,
  School,
  ArrowRight,
  MapPin,
  RefreshCw,
  Search,
  Inbox,
  CheckCircle2,
  Clock,
  AlertTriangle,
} from "lucide-react";
import { formatTanggalID } from "@/lib/constants";
import {
  JenjangBadge,
  JenisSkBadge,
  StatusSekolahBadge,
  WorkflowBadge,
} from "@/components/StatusBadge";

interface DashboardData {
  kpi: {
    totalSk: number;
    terbitCount: number;
    pendingCount: number;
    draftCount: number;
    totalSchools: number;
    expiringCount: number;
    pendingApplications?: number;
  };
  byJenjang: {
    jenjang: string;
    negeri: number;
    swasta: number;
    totalSchools: number;
    totalSk: number;
    terbitSk: number;
  }[];
  byDistrict: {
    id: number;
    name: string;
    schools: number;
    skCount: number;
  }[];
  expiringSoon: {
    id: string;
    skNumber: string;
    schoolName: string;
    jenjang: string;
    districtName: string;
    validUntil: string;
    daysLeft: number | null;
  }[];
  actionQueue: {
    id: string;
    skNumber: string;
    jenisSk: string;
    workflowStatus: string;
    issuedDate: string;
    school: {
      name: string;
      jenjang: string;
      statusSekolah: string;
      district: { name: string };
    };
  }[];
  recentDocuments: {
    id: string;
    skNumber: string;
    jenisSk: string;
    workflowStatus: string;
    issuedDate: string;
    school: {
      name: string;
      jenjang: string;
      statusSekolah: string;
      district: { name: string };
    };
  }[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tableTab, setTableTab] = useState<"RECENT" | "QUEUE" | "EXPIRING">("RECENT");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-5 lg:p-6 max-w-[1440px] mx-auto">
        <div className="animate-pulse space-y-5">
          <div className="h-12 bg-white rounded-full border border-[#E8EAEF]" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-3 h-72 bg-white rounded-3xl border border-[#E8EAEF]" />
            <div className="lg:col-span-6 h-72 bg-white rounded-3xl border border-[#E8EAEF]" />
            <div className="lg:col-span-3 h-72 bg-white rounded-3xl border border-[#E8EAEF]" />
          </div>
          <div className="h-64 bg-white rounded-3xl border border-[#E8EAEF]" />
        </div>
      </div>
    );
  }

  if (!data) {
    return <div className="p-8 text-sm text-rose-600">Gagal memuat data dasbor.</div>;
  }

  const maxDistrictSchools = Math.max(...data.byDistrict.map((d) => d.schools), 1);
  const q = searchQuery.trim().toLowerCase();

  const filteredRecent = data.recentDocuments.filter(
    (d) =>
      !q ||
      d.school.name.toLowerCase().includes(q) ||
      d.skNumber.toLowerCase().includes(q) ||
      d.school.district.name.toLowerCase().includes(q)
  );

  const filteredQueue = data.actionQueue.filter(
    (d) =>
      !q ||
      d.school.name.toLowerCase().includes(q) ||
      d.skNumber.toLowerCase().includes(q)
  );

  const leftList =
    data.actionQueue.length > 0
      ? data.actionQueue.slice(0, 5)
      : data.recentDocuments.slice(0, 5);

  return (
    <div className="p-4 sm:p-5 lg:p-6 max-w-[1440px] mx-auto space-y-5">
      {/* Top Pill Context Strip (Sentinel Header Bar) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-extrabold tracking-tight text-[#111315] mr-1">
            DASBOR
          </h1>
          <span className="inline-flex items-center rounded-full bg-[#FEF08A] text-[#422006] px-3 py-1 text-xs font-bold font-mono">
            SK: {data.kpi.totalSk}
          </span>
          <span className="inline-flex items-center rounded-full bg-[#C7F464] text-[#1A2E05] px-3 py-1 text-xs font-bold font-mono">
            Terbit: {data.kpi.terbitCount}
          </span>
          <span className="inline-flex items-center rounded-full bg-[#818CF8] text-white px-3 py-1 text-xs font-bold font-mono">
            Proses: {data.kpi.pendingCount}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E5E7EB] px-3 py-1 text-xs font-semibold text-[#374151]">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Sekolah: <strong className="font-mono text-[#111315]">{data.kpi.totalSchools}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E5E7EB] px-3 py-1 text-xs font-semibold text-[#374151]">
            <span
              className={`h-2 w-2 rounded-full ${
                data.kpi.expiringCount > 0 ? "bg-rose-500" : "bg-slate-300"
              }`}
            />
            Perpanjangan: <strong className="font-mono text-[#111315]">{data.kpi.expiringCount}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/permohonan-masuk"
            className="inline-flex items-center gap-2 rounded-full bg-[#111315] hover:bg-[#272A30] text-white font-semibold text-xs px-4 py-2 shadow-xs transition"
          >
            <Inbox className="h-3.5 w-3.5" />
            Permohonan Masuk
            {(data.kpi.pendingApplications || 0) > 0 && (
              <span className="rounded-full bg-[#C7F464] text-[#1A2E05] text-[10px] font-extrabold px-1.5 py-0.5 font-mono">
                {data.kpi.pendingApplications}
              </span>
            )}
          </Link>
          <Link
            href="/sekolah"
            className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-[#F8F9FB] border border-[#E2E5EC] text-[#111315] font-semibold text-xs px-4 py-2 transition"
          >
            <School className="h-3.5 w-3.5 text-[#6B7280]" />
            Data Sekolah
          </Link>
        </div>
      </div>

      {/* Main 3-Column Bento Workspace */}
      <div className="grid lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Column: Antrean / SK Aktif Cards */}
        <div className="lg:col-span-3 flex flex-col gap-2.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">
              Antrean &amp; Terbaru
            </span>
            <Link href="/sk" className="text-[11px] font-semibold text-[#111315] hover:underline">
              Semua →
            </Link>
          </div>

          {leftList.length === 0 ? (
            <div className="sentinel-card p-6 text-center flex-1 flex flex-col items-center justify-center text-xs text-[#6B7280]">
              <FileText className="h-7 w-7 text-slate-300 mb-2" />
              Belum ada dokumen SK tercatat.
            </div>
          ) : (
            <div className="space-y-2.5">
              {leftList.map((item) => (
                <Link
                  key={item.id}
                  href={`/sk/${item.id}`}
                  className="block rounded-2xl bg-white border border-[#E8EAEF] hover:border-[#111315]/30 p-3.5 shadow-[0_1px_6px_rgba(15,23,42,0.03)] transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#111315] truncate">
                      {item.skNumber}
                    </span>
                    <WorkflowBadge status={item.workflowStatus} />
                  </div>
                  <div className="text-xs font-semibold text-[#374151] mt-1.5 truncate">
                    {item.school.name}
                  </div>
                  <div className="text-[11px] text-[#8A909E] mt-1 font-mono">
                    {item.school.jenjang} • {formatTanggalID(item.issuedDate)}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Center Column: Alur Perizinan & Matriks Jenjang (Sentinel Visual Stage) */}
        <div className="lg:col-span-6 sentinel-card p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-[#111315]">
                Alur &amp; Rekap Perizinan
              </h2>
              <p className="text-xs text-[#6B7280]">
                Dinas Pendidikan Kabupaten Nunukan • PAUD, TK, SD, SMP
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F5F7] border border-[#E5E7EB] px-3 py-1 text-[11px] font-semibold text-[#374151]">
              <span className="h-2 w-2 rounded-full bg-[#C7F464]" />
              21 Kecamatan Aktif
            </span>
          </div>

          {/* Connected Pill Flow (Echoing Sentinel Attack Path Stage) */}
          <div className="rounded-3xl bg-[#F8F9FB] border border-[#ECEEF2] p-4 sm:p-5 relative">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 relative">
              {[
                {
                  step: "01 Pengajuan",
                  count: data.kpi.pendingApplications || 0,
                  sub: "Permohonan masuk",
                  dot: "bg-[#BAE6FD]",
                },
                {
                  step: "02 Draft / Revisi",
                  count: data.kpi.draftCount,
                  sub: "Disusun operator",
                  dot: "bg-[#FEF08A]",
                },
                {
                  step: "03 Proses SK",
                  count: data.kpi.pendingCount,
                  sub: "Verifikasi & ACC",
                  dot: "bg-[#818CF8]",
                },
                {
                  step: "04 SK Terbit",
                  count: data.kpi.terbitCount,
                  sub: "Aktif & QR Valid",
                  dot: "bg-[#C7F464]",
                },
              ].map((node) => (
                <div
                  key={node.step}
                  className="rounded-2xl bg-white border border-[#E8EAEF] p-3 flex flex-col justify-between shadow-[0_1px_4px_rgba(0,0,0,0.02)]"
                >
                  <span className="inline-flex w-fit items-center rounded-md bg-[#111315] text-white text-[10px] font-bold px-2 py-0.5 font-mono">
                    {node.step}
                  </span>
                  <div className="mt-3 flex items-baseline justify-between">
                    <span className="text-2xl font-extrabold text-[#111315] font-mono">
                      {node.count}
                    </span>
                    <span className={`h-3 w-3 rounded-sm ${node.dot}`} />
                  </div>
                  <div className="text-[11px] text-[#6B7280] mt-1">{node.sub}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 4 Jenjang Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {data.byJenjang.map((row) => (
              <div
                key={row.jenjang}
                className="rounded-2xl bg-[#F8F9FB] border border-[#ECEEF2] p-3.5 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <JenjangBadge jenjang={row.jenjang} />
                  <span className="text-[11px] font-mono text-[#6B7280]">
                    {row.totalSchools} skl
                  </span>
                </div>
                <div className="mt-3">
                  <div className="text-xl font-extrabold text-[#111315] font-mono">
                    {row.totalSk}
                  </div>
                  <div className="text-[10px] text-[#6B7280]">
                    Negeri {row.negeri} • Swasta {row.swasta}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Sebaran Wilayah (Sentinel Indicators Card) */}
        <div className="lg:col-span-3 sentinel-card p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="grid grid-cols-3 gap-2 pb-3 border-b border-[#ECEEF2] text-center">
              <div>
                <div className="text-xs font-bold text-[#111315]">Wilayah</div>
                <div className="text-[11px] font-mono text-[#6B7280]">
                  {data.byDistrict.length} aktif
                </div>
              </div>
              <div>
                <div className="text-xs font-bold text-[#111315]">Sekolah</div>
                <div className="text-[11px] font-mono text-[#6B7280]">
                  {data.kpi.totalSchools} unit
                </div>
              </div>
              <div>
                <div className="text-xs font-bold text-[#111315]">SK</div>
                <div className="text-[11px] font-mono text-[#6B7280]">
                  {data.kpi.totalSk} dok
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between mt-3 mb-3">
              <h3 className="text-sm font-extrabold text-[#111315] flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#6B7280]" />
                Sebaran Kecamatan
              </h3>
            </div>

            {data.byDistrict.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#6B7280]">
                Belum ada sekolah terdaftar di kecamatan.
              </div>
            ) : (
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {data.byDistrict.slice(0, 7).map((d) => (
                  <div key={d.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#111315] truncate">
                        Kec. {d.name}
                      </span>
                      <span className="font-mono text-[11px] font-bold text-[#374151] shrink-0">
                        {d.schools} skl • {d.skCount} SK
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#ECEEF2] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#111315]"
                        style={{
                          width: `${Math.max(12, (d.schools / maxDistrictSchools) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/permohonan-masuk"
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#111315] hover:bg-[#272A30] text-white text-xs font-bold py-2.5 px-4 transition"
          >
            Buka Rekapan Pendaftar
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Bottom Tabbed Data Table Card (Sentinel Related Alerts Table Style) */}
      <div className="sentinel-card overflow-hidden">
        <div className="px-5 py-4 border-b border-[#ECEEF2] flex flex-wrap items-center justify-between gap-3">
          {/* Pill Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTableTab("RECENT")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                tableTab === "RECENT"
                  ? "bg-[#111315] text-white"
                  : "text-[#6B7280] hover:bg-[#F4F5F7] hover:text-[#111315]"
              }`}
            >
              Dokumen SK Terbaru ({data.recentDocuments.length})
            </button>
            <button
              type="button"
              onClick={() => setTableTab("QUEUE")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                tableTab === "QUEUE"
                  ? "bg-[#111315] text-white"
                  : "text-[#6B7280] hover:bg-[#F4F5F7] hover:text-[#111315]"
              }`}
            >
              Antrean Proses ({data.actionQueue.length})
            </button>
            <button
              type="button"
              onClick={() => setTableTab("EXPIRING")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer inline-flex items-center gap-1.5 ${
                tableTab === "EXPIRING"
                  ? "bg-[#111315] text-white"
                  : "text-[#6B7280] hover:bg-[#F4F5F7] hover:text-[#111315]"
              }`}
            >
              Perlu Perpanjangan ({data.expiringSoon.length})
            </button>
          </div>

          {/* Search Filter & CTA */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-[#8A909E] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari sekolah / nomor SK..."
                className="rounded-full border border-[#E2E5EC] bg-[#F8F9FB] focus:bg-white pl-8 pr-3.5 py-1.5 text-xs text-[#111315] focus:outline-none focus:border-[#111315] w-48 sm:w-56 transition"
              />
            </div>
            <Link
              href="/sk"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E5EC] bg-white hover:bg-[#F4F5F7] text-[#111315] text-xs font-semibold px-3.5 py-1.5 transition"
            >
              Semua SK
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        <div className="overflow-x-auto">
          {tableTab === "EXPIRING" ? (
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] text-[#8A909E] border-b border-[#F1F3F5]">
                <tr>
                  <th className="px-5 py-3 font-semibold">Nomor SK</th>
                  <th className="px-4 py-3 font-semibold">Satuan Pendidikan</th>
                  <th className="px-4 py-3 font-semibold">Kecamatan</th>
                  <th className="px-4 py-3 font-semibold">Masa Berlaku</th>
                  <th className="px-5 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F3F5]">
                {data.expiringSoon.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-[#8A909E]">
                      <CheckCircle2 className="h-6 w-6 text-emerald-500 mx-auto mb-1.5" />
                      Tidak ada SK yang mendekati habis masa berlaku.
                    </td>
                  </tr>
                ) : (
                  data.expiringSoon.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F8F9FB] transition-colors">
                      <td className="px-5 py-3.5 font-mono font-bold text-[#111315] whitespace-nowrap">
                        {item.skNumber}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-[#111315]">{item.schoolName}</div>
                        <div className="mt-1">
                          <JenjangBadge jenjang={item.jenjang} />
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-[#4B5563]">Kec. {item.districtName}</td>
                      <td className="px-4 py-3.5 font-mono text-amber-700 font-semibold whitespace-nowrap">
                        {formatTanggalID(item.validUntil)} (
                        {item.daysLeft !== null && item.daysLeft >= 0
                          ? `${item.daysLeft} hari`
                          : "Kedaluwarsa"}
                        )
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <Link
                          href={`/sk/buat?renewFrom=${item.id}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] hover:bg-[#272A30] text-white text-[11px] font-semibold px-3.5 py-1.5 transition"
                        >
                          <RefreshCw className="h-3 w-3" />
                          Perpanjang
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] text-[#8A909E] border-b border-[#F1F3F5]">
                <tr>
                  <th className="px-5 py-3 font-semibold">Nomor SK</th>
                  <th className="px-4 py-3 font-semibold">Satuan Pendidikan</th>
                  <th className="px-4 py-3 font-semibold">Jenis &amp; Jenjang</th>
                  <th className="px-4 py-3 font-semibold">Tanggal</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F3F5]">
                {(tableTab === "QUEUE" ? filteredQueue : filteredRecent).length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-[#8A909E]">
                      {tableTab === "QUEUE" ? (
                        <>
                          <Clock className="h-6 w-6 text-slate-300 mx-auto mb-1.5" />
                          Tidak ada dokumen dalam antrean proses.
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="h-6 w-6 text-slate-300 mx-auto mb-1.5" />
                          Belum ada dokumen SK yang sesuai.
                        </>
                      )}
                    </td>
                  </tr>
                ) : (
                  (tableTab === "QUEUE" ? filteredQueue : filteredRecent).map((doc) => (
                    <tr key={doc.id} className="hover:bg-[#F8F9FB] transition-colors">
                      <td className="px-5 py-3.5 font-mono font-bold text-[#111315] whitespace-nowrap">
                        {doc.skNumber}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-[#111315]">{doc.school.name}</div>
                        <div className="text-[11px] text-[#6B7280] mt-0.5">
                          Kec. {doc.school.district.name}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <JenjangBadge jenjang={doc.school.jenjang} />
                          <StatusSekolahBadge status={doc.school.statusSekolah} />
                          <JenisSkBadge jenis={doc.jenisSk} />
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[#4B5563] whitespace-nowrap">
                        {formatTanggalID(doc.issuedDate)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <WorkflowBadge status={doc.workflowStatus} />
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <Link
                          href={`/sk/${doc.id}`}
                          className="inline-flex items-center gap-1 rounded-full bg-[#F4F5F7] hover:bg-[#111315] text-[#111315] hover:text-white text-[11px] font-semibold px-3.5 py-1.5 transition"
                        >
                          Buka SK
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
