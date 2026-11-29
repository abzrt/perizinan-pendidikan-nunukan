"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FileText,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FilePlus2,
  School,
  ArrowRight,
  MapPin,
  RefreshCw,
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
      <div className="p-8 max-w-7xl mx-auto">
        <div className="animate-pulse space-y-6">
          <div className="h-24 bg-slate-200 rounded-2xl" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 bg-slate-200 rounded-2xl" />
            ))}
          </div>
          <div className="h-64 bg-slate-200 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!data) {
    return <div className="p-8 text-sm text-rose-600">Gagal memuat data dasbor.</div>;
  }

  const maxDistrictSchools = Math.max(...data.byDistrict.map((d) => d.schools), 1);

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Hero Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#0F2C59] via-[#13386F] to-[#1A4B8F] text-white p-6 lg:p-7 shadow-lg flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
            Dinas Pendidikan Kabupaten Nunukan
          </div>
          <h1 className="text-2xl font-extrabold mt-1 tracking-tight">
            Dasbor Perizinan Satuan Pendidikan
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 mt-1 max-w-2xl">
            Pantau penerbitan SK Izin Pendirian & SK Izin Operasional jenjang PAUD, TK,
            SD, dan SMP Negeri/Swasta di seluruh 21 Kecamatan Kabupaten Nunukan.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link
            href="/permohonan-masuk"
            className="inline-flex items-center gap-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-sm px-4 py-2.5 border border-white/25 transition"
          >
            Permohonan Masuk
            {(data.kpi.pendingApplications || 0) > 0 && (
              <span className="rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold px-2 py-0.5">
                {data.kpi.pendingApplications}
              </span>
            )}
          </Link>
          <Link
            href="/sk/buat"
            className="inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm px-4 py-2.5 shadow-md transition"
          >
            <FilePlus2 className="h-4 w-4" />
            Buat SK Baru
          </Link>
          <Link
            href="/sekolah"
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm px-4 py-2.5 border border-white/20 transition"
          >
            <School className="h-4 w-4" />
            Data Sekolah
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Total SK Tercatat</span>
            <div className="h-9 w-9 rounded-xl bg-blue-50 text-[#0F2C59] flex items-center justify-center">
              <FileText className="h-4 w-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-2">{data.kpi.totalSk}</div>
          <div className="text-xs text-slate-500 mt-1">
            Dari {data.kpi.totalSchools} satuan pendidikan terdaftar
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">SK Terbit & Aktif</span>
            <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-emerald-700 mt-2">
            {data.kpi.terbitCount}
          </div>
          <div className="text-xs text-slate-500 mt-1">Terverifikasi QR Code publik</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Dalam Proses</span>
            <div className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-indigo-700 mt-2">
            {data.kpi.pendingCount}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {data.kpi.draftCount} draft tersimpan
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-amber-200 bg-amber-50/30 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-800 uppercase">
              Segera Perpanjangan
            </span>
            <div className="h-9 w-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <AlertTriangle className="h-4 w-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-amber-700 mt-2">
            {data.kpi.expiringCount}
          </div>
          <div className="text-xs text-amber-800/80 mt-1">
            Habis masa berlaku ≤ 90 hari
          </div>
        </div>
      </div>

      {/* Expiry Alert Banner */}
      {data.expiringSoon.length > 0 && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              Peringatan Masa Berlaku SK Izin Operasional (Perlu Perpanjangan)
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            {data.expiringSoon.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-amber-200 p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <JenjangBadge jenjang={item.jenjang} />
                    <span className="font-bold text-sm text-slate-900 truncate">
                      {item.schoolName}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    No: {item.skNumber} • Kec. {item.districtName}
                  </div>
                  <div className="text-xs font-semibold text-amber-700 mt-0.5">
                    Berakhir: {formatTanggalID(item.validUntil)} (
                    {item.daysLeft !== null && item.daysLeft >= 0
                      ? `${item.daysLeft} hari lagi`
                      : "Sudah kedaluwarsa"}
                    )
                  </div>
                </div>
                <Link
                  href={`/sk/buat?renewFrom=${item.id}`}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold px-3 py-2 transition"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Perpanjang
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Breakdown Grid: Jenjang & Kecamatan */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Jenjang Matrix */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Rekapitulasi per Jenjang Pendidikan
              </h2>
              <p className="text-xs text-slate-500">
                Distribusi satuan pendidikan Negeri/Swasta dan SK yang telah diterbitkan
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            {data.byJenjang.map((row) => (
              <div
                key={row.jenjang}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <JenjangBadge jenjang={row.jenjang} />
                  <span className="text-xs font-bold text-slate-500">
                    {row.totalSchools} Sekolah
                  </span>
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <div>
                    <div className="text-2xl font-extrabold text-slate-900">
                      {row.totalSk}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      SK Tercatat ({row.terbitSk} Terbit)
                    </div>
                  </div>
                  <div className="text-right text-xs space-y-0.5">
                    <div className="text-blue-700 font-semibold">
                      Negeri: {row.negeri}
                    </div>
                    <div className="text-amber-700 font-semibold">
                      Swasta: {row.swasta}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sebaran per Kecamatan */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="h-4 w-4 text-amber-600" />
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Sebaran Wilayah Kab. Nunukan
              </h2>
              <p className="text-xs text-slate-500">
                Kecamatan dengan satuan pendidikan aktif terdaftar
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {data.byDistrict.map((d) => (
              <div key={d.id}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-semibold text-slate-700">Kec. {d.name}</span>
                  <span className="text-slate-500 font-medium">
                    {d.schools} Sekolah • {d.skCount} SK
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0F2C59] to-amber-500"
                    style={{ width: `${Math.max(12, (d.schools / maxDistrictSchools) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Antrean Proses & SK Terbaru */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Dokumen SK Terbaru & Antrean Tindak Lanjut
            </h2>
            <p className="text-xs text-slate-500">
              Klik dokumen untuk melihat pratinjau F4/A4, memverifikasi, atau mencetak SK
            </p>
          </div>
          <Link
            href="/sk"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0F2C59] hover:underline"
          >
            Lihat Semua SK
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-6 py-3 font-bold">Satuan Pendidikan</th>
                <th className="px-4 py-3 font-bold">Jenis & Nomor SK</th>
                <th className="px-4 py-3 font-bold">Tanggal</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-6 py-3 text-right font-bold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.recentDocuments.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-6 py-3.5">
                    <div className="font-bold text-slate-900">{doc.school.name}</div>
                    <div className="flex items-center gap-1.5 mt-1">
                      <JenjangBadge jenjang={doc.school.jenjang} />
                      <StatusSekolahBadge status={doc.school.statusSekolah} />
                      <span className="text-xs text-slate-500">
                        Kec. {doc.school.district.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <JenisSkBadge jenis={doc.jenisSk} />
                    <div className="text-xs font-mono text-slate-700 mt-1">
                      {doc.skNumber}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                    {formatTanggalID(doc.issuedDate)}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <WorkflowBadge status={doc.workflowStatus} />
                  </td>
                  <td className="px-6 py-3.5 text-right whitespace-nowrap">
                    <Link
                      href={`/sk/${doc.id}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0F2C59]/10 hover:bg-[#0F2C59] text-[#0F2C59] hover:text-white text-xs font-bold px-3 py-1.5 transition"
                    >
                      Buka SK
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
