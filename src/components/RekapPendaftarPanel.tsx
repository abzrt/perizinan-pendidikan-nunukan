"use client";

import { useEffect, useState } from "react";
import { Download, Users, FileSpreadsheet, Building2, CheckCircle2, Clock } from "lucide-react";
import { APPLICATION_STATUS_META, formatTanggalID } from "@/lib/constants";

export interface RekapPermitApp {
  id: string;
  trackingCode: string;
  jenisSk: string;
  tipePermohonan: string;
  jenjang: string;
  subJenjang: string;
  statusSekolah: string;
  applicantName: string;
  applicantPosition: string;
  applicantPhone: string;
  applicantEmail: string;
  applicantNik?: string;
  applicantNpwp?: string;
  schoolName: string;
  npsn: string;
  principalName: string;
  village: string;
  address: string;
  foundationName: string;
  status: string;
  createdAt: string;
  district: { name: string };
  documents: { id: string }[];
}

interface PemohonAccount {
  id: string;
  name: string;
  email: string;
  nip: string;
  emailVerified: boolean;
  isActive: boolean;
  createdAt: string;
}

export function RekapPendaftarPanel({
  applications,
}: {
  applications: RekapPermitApp[];
}) {
  const [accounts, setAccounts] = useState<PemohonAccount[]>([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    fetch("/api/permohonan/rekap")
      .then((r) => (r.ok ? r.json() : { pemohonAccounts: [] }))
      .then((d) => setAccounts(d.pemohonAccounts || []))
      .catch(() => {})
      .finally(() => setLoadingAccounts(false));
  }, []);

  const total = applications.length;
  const pendirian = applications.filter((a) => a.jenisSk === "PENDIRIAN").length;
  const operasional = applications.filter((a) => a.jenisSk === "OPERASIONAL").length;
  const swasta = applications.filter((a) => a.statusSekolah === "SWASTA").length;
  const negeri = applications.filter((a) => a.statusSekolah === "NEGERI").length;

  const byJenjang = ["PAUD", "TK", "SD", "SMP"].map((j) => ({
    jenjang: j,
    jumlah: applications.filter((a) => a.jenjang === j).length,
  }));

  const districtMap = new Map<string, number>();
  for (const a of applications) {
    const dName = a.district?.name || "Lainnya";
    districtMap.set(dName, (districtMap.get(dName) || 0) + 1);
  }
  const byDistrict = Array.from(districtMap.entries()).sort((a, b) => b[1] - a[1]);

  const verifiedAccounts = accounts.filter((a) => a.emailVerified).length;

  async function handleExportExcel() {
    setExporting(true);
    try {
      const XLSX = await import("xlsx");
      const wb = XLSX.utils.book_new();

      const sheet1Rows = applications.map((a, idx) => ({
        No: idx + 1,
        "Tanggal Daftar": formatTanggalID(a.createdAt),
        "Kode Registrasi": a.trackingCode,
        "Nama Satuan Pendidikan": a.schoolName,
        "Yayasan Penyelenggara": a.foundationName || "-",
        Jenjang: `${a.jenjang} (${a.subJenjang})`,
        "Status Sekolah": a.statusSekolah,
        "Jenis SK": a.jenisSk === "PENDIRIAN" ? "Izin Pendirian" : "Izin Operasional",
        "Tipe Permohonan": a.tipePermohonan,
        Kecamatan: a.district?.name || "-",
        "Nama Pemohon": a.applicantName,
        NIK: a.applicantNik || "-",
        "No. NPWP": a.applicantNpwp || "-",
        "No. HP/WA": a.applicantPhone,
        Email: a.applicantEmail || "-",
        "Jumlah Berkas": a.documents.length,
        "Status Proses": APPLICATION_STATUS_META[a.status]?.label || a.status,
      }));
      const ws1 = XLSX.utils.json_to_sheet(
        sheet1Rows.length ? sheet1Rows : [{ Info: "Belum ada data permohonan" }]
      );
      XLSX.utils.book_append_sheet(wb, ws1, "Rekap Permohonan");

      const sheet2Rows = [
        ...byJenjang.map((r) => ({ Kategori: "Jenjang", Nama: r.jenjang, Jumlah: r.jumlah })),
        ...byDistrict.map(([name, count]) => ({
          Kategori: "Kecamatan",
          Nama: name,
          Jumlah: count,
        })),
      ];
      const ws2 = XLSX.utils.json_to_sheet(
        sheet2Rows.length ? sheet2Rows : [{ Info: "Belum ada data" }]
      );
      XLSX.utils.book_append_sheet(wb, ws2, "Rekap Jenjang & Wilayah");

      const sheet3Rows = accounts.map((u, idx) => ({
        No: idx + 1,
        "Tanggal Daftar": formatTanggalID(u.createdAt),
        "Nama Lengkap": u.name,
        Email: u.email,
        "No. HP/WA": u.nip || "-",
        "Status Email": u.emailVerified ? "Terverifikasi" : "Menunggu Verifikasi",
      }));
      const ws3 = XLSX.utils.json_to_sheet(
        sheet3Rows.length ? sheet3Rows : [{ Info: "Belum ada akun pemohon" }]
      );
      XLSX.utils.book_append_sheet(wb, ws3, "Akun Pemohon");

      const today = new Date().toISOString().slice(0, 10);
      XLSX.writeFile(wb, `Rekap_Pendaftar_SI-PENDIK_${today}.xlsx`);
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards + Export */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="h-4 w-4 text-[#111315]" />
          <h2 className="text-sm font-extrabold text-slate-900">
            Ringkasan Rekapan Pendaftar
          </h2>
        </div>
        <button
          type="button"
          onClick={handleExportExcel}
          disabled={exporting}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 shadow-xs transition cursor-pointer disabled:opacity-60"
        >
          <Download className="h-3.5 w-3.5" />
          {exporting ? "Menyiapkan Excel..." : "Export Rekapan Excel (.xlsx)"}
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase">Total Permohonan</div>
          <div className="text-2xl font-extrabold text-[#111315] mt-1">{total}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            Pendirian: <strong>{pendirian}</strong> • Operasional: <strong>{operasional}</strong>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase">Status Satuan</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{swasta} / {negeri}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            Swasta (Yayasan): <strong>{swasta}</strong> • Negeri: <strong>{negeri}</strong>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase">Rekap Jenjang</div>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {byJenjang.map((j) => (
              <span
                key={j.jenjang}
                className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700"
              >
                {j.jenjang}: {j.jumlah}
              </span>
            ))}
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase">Akun Pemohon</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">
            {loadingAccounts ? "..." : accounts.length}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Terverifikasi: <strong>{verifiedAccounts}</strong> • Belum: <strong>{accounts.length - verifiedAccounts}</strong>
          </div>
        </div>
      </div>

      {/* Sebaran per Kecamatan */}
      {byDistrict.length > 0 && (
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs">
          <div className="text-xs font-extrabold text-slate-700 mb-2.5">
            Sebaran Pendaftar per Kecamatan
          </div>
          <div className="flex flex-wrap gap-2">
            {byDistrict.map(([name, count]) => (
              <span
                key={name}
                className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-bold text-[#111315]"
              >
                {name}
                <span className="rounded-full bg-[#111315] text-white text-[10px] px-1.5 py-0.5">
                  {count}
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Tabel Rekapan Permohonan Sekolah / Yayasan */}
      <div className="rounded-2xl bg-white border border-[#E8EAEF] shadow-[0_2px_10px_rgba(15,23,42,0.03)] overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center gap-2 bg-slate-50/70">
          <Building2 className="h-4 w-4 text-[#111315]" />
          <h3 className="text-xs font-extrabold text-slate-800 uppercase">
            Rekapan Pengajuan Sekolah / Yayasan ({applications.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="px-3 py-2.5">No</th>
                <th className="px-3 py-2.5">Tanggal</th>
                <th className="px-3 py-2.5">Kode Tiket</th>
                <th className="px-3 py-2.5">Sekolah &amp; Yayasan</th>
                <th className="px-3 py-2.5">Jenjang / Jenis</th>
                <th className="px-3 py-2.5">Kecamatan</th>
                <th className="px-3 py-2.5">Pemohon</th>
                <th className="px-3 py-2.5">Berkas</th>
                <th className="px-3 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-slate-400">
                    Belum ada permohonan yang sesuai filter.
                  </td>
                </tr>
              ) : (
                applications.map((a, idx) => {
                  const meta = APPLICATION_STATUS_META[a.status];
                  return (
                    <tr key={a.id} className="hover:bg-slate-50/70">
                      <td className="px-3 py-2.5 text-slate-500">{idx + 1}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap text-slate-600">
                        {formatTanggalID(a.createdAt)}
                      </td>
                      <td className="px-3 py-2.5 font-mono font-bold text-[#111315] whitespace-nowrap">
                        {a.trackingCode}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="font-bold text-slate-900">{a.schoolName}</div>
                        {a.foundationName && (
                          <div className="text-[11px] text-slate-500">{a.foundationName}</div>
                        )}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        <div className="font-semibold text-slate-800">
                          {a.jenjang} • {a.statusSekolah}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {a.jenisSk === "PENDIRIAN" ? "Izin Pendirian" : "Izin Operasional"}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap text-slate-700">
                        {a.district?.name || "-"}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="font-semibold text-slate-800">{a.applicantName}</div>
                        <div className="text-[11px] text-slate-500">{a.applicantPhone}</div>
                      </td>
                      <td className="px-3 py-2.5 text-center font-bold text-slate-700">
                        {a.documents.length}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            meta?.bg || "bg-slate-100"
                          } ${meta?.color || "text-slate-700"}`}
                        >
                          {meta?.label || a.status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tabel Akun Pemohon Terdaftar */}
      <div className="rounded-2xl bg-white border border-[#E8EAEF] shadow-[0_2px_10px_rgba(15,23,42,0.03)] overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center gap-2 bg-slate-50/70">
          <Users className="h-4 w-4 text-[#111315]" />
          <h3 className="text-xs font-extrabold text-slate-800 uppercase">
            Daftar Akun Pemohon Terdaftar ({accounts.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="px-3 py-2.5">No</th>
                <th className="px-3 py-2.5">Tanggal Daftar</th>
                <th className="px-3 py-2.5">Nama Lengkap</th>
                <th className="px-3 py-2.5">Email</th>
                <th className="px-3 py-2.5">No. HP / WA</th>
                <th className="px-3 py-2.5">Status Verifikasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loadingAccounts ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-slate-400">
                    Memuat data akun pemohon...
                  </td>
                </tr>
              ) : accounts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-slate-400">
                    Belum ada akun pemohon yang mendaftar.
                  </td>
                </tr>
              ) : (
                accounts.map((u, idx) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2.5 text-slate-500">{idx + 1}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-slate-600">
                      {formatTanggalID(u.createdAt)}
                    </td>
                    <td className="px-3 py-2.5 font-bold text-slate-900">{u.name}</td>
                    <td className="px-3 py-2.5 text-slate-700">{u.email}</td>
                    <td className="px-3 py-2.5 text-slate-700">{u.nip || "-"}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      {u.emailVerified ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" /> Terverifikasi
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[10px] font-bold text-amber-700">
                          <Clock className="h-3 w-3" /> Menunggu Verifikasi
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
