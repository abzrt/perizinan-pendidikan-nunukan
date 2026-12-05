"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  FilePlus2,
  Search,
  Download,
  Eye,
  Edit3,
  RefreshCw,
  Filter,
} from "lucide-react";
import { formatTanggalID } from "@/lib/constants";
import {
  JenjangBadge,
  JenisSkBadge,
  StatusSekolahBadge,
  WorkflowBadge,
} from "@/components/StatusBadge";

interface SkItem {
  id: string;
  skNumber: string;
  verificationCode: string;
  jenisSk: string;
  tipePermohonan: string;
  tentang: string;
  issuedDate: string;
  validUntil: string | null;
  workflowStatus: string;
  school: {
    id: string;
    name: string;
    npsn: string;
    jenjang: string;
    statusSekolah: string;
    district: { id: number; name: string };
  };
}

interface District {
  id: number;
  name: string;
}

export default function SkListPage() {
  const [documents, setDocuments] = useState<SkItem[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [jenisSk, setJenisSk] = useState("ALL");
  const [jenjang, setJenjang] = useState("ALL");
  const [statusSekolah, setStatusSekolah] = useState("ALL");
  const [workflowStatus, setWorkflowStatus] = useState("ALL");
  const [districtId, setDistrictId] = useState("ALL");

  const fetchList = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (jenisSk !== "ALL") params.set("jenisSk", jenisSk);
    if (jenjang !== "ALL") params.set("jenjang", jenjang);
    if (statusSekolah !== "ALL") params.set("statusSekolah", statusSekolah);
    if (workflowStatus !== "ALL") params.set("workflowStatus", workflowStatus);
    if (districtId !== "ALL") params.set("districtId", districtId);

    const res = await fetch(`/api/sk?${params.toString()}`);
    const data = await res.json();
    setDocuments(data.documents || []);
    setLoading(false);
  }, [search, jenisSk, jenjang, statusSekolah, workflowStatus, districtId]);

  useEffect(() => {
    fetch("/api/master/bootstrap")
      .then((r) => r.json())
      .then((d) => setDistricts(d.districts || []));
  }, []);

  useEffect(() => {
    const t = setTimeout(fetchList, 180);
    return () => clearTimeout(t);
  }, [fetchList]);

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Arsip & Manajemen SK Perizinan
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Daftar seluruh SK Izin Pendirian & Operasional PAUD, TK, SD, SMP Negeri & Swasta
          </p>
        </div>
        <Link
          href="/sk/buat"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#111315] hover:bg-[#272A30] text-white font-bold text-sm px-4 py-2.5 shadow transition"
        >
          <FilePlus2 className="h-4 w-4 text-amber-400" />
          Buat SK Baru
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase">
          <Filter className="h-3.5 w-3.5" />
          Pencarian & Filter Dokumen
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
          <div className="lg:col-span-2 relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama sekolah, nomor SK, NPSN..."
              className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#111315]/25 focus:border-[#111315]"
            />
          </div>

          <select
            value={jenisSk}
            onChange={(e) => setJenisSk(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
          >
            <option value="ALL">Semua Jenis SK</option>
            <option value="PENDIRIAN">SK Izin Pendirian</option>
            <option value="OPERASIONAL">SK Izin Operasional</option>
          </select>

          <select
            value={jenjang}
            onChange={(e) => setJenjang(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
          >
            <option value="ALL">Semua Jenjang</option>
            <option value="PAUD">PAUD</option>
            <option value="TK">TK</option>
            <option value="SD">SD</option>
            <option value="SMP">SMP</option>
          </select>

          <select
            value={statusSekolah}
            onChange={(e) => setStatusSekolah(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
          >
            <option value="ALL">Negeri & Swasta</option>
            <option value="NEGERI">Negeri</option>
            <option value="SWASTA">Swasta</option>
          </select>

          <select
            value={workflowStatus}
            onChange={(e) => setWorkflowStatus(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
          >
            <option value="ALL">Semua Status SK</option>
            <option value="DRAFT">Draft</option>
            <option value="VERIFIKASI">Menunggu Verifikasi</option>
            <option value="REVISI">Perlu Revisi</option>
            <option value="PERSETUJUAN">Menunggu Persetujuan</option>
            <option value="TERBIT">Terbit / Aktif</option>
            <option value="DICABUT">Dicabut</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">Kecamatan:</span>
            <select
              value={districtId}
              onChange={(e) => setDistrictId(e.target.value)}
              className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs bg-white"
            >
              <option value="ALL">Semua 21 Kecamatan Kab. Nunukan</option>
              {districts.map((d) => (
                <option key={d.id} value={d.id}>
                  Kec. {d.name}
                </option>
              ))}
            </select>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            Menampilkan {documents.length} dokumen SK
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#E8EAEF] shadow-[0_2px_10px_rgba(15,23,42,0.03)] overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Memuat arsip SK...
          </div>
        ) : documents.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-sm font-bold text-slate-700">
              Belum ada dokumen SK yang cocok dengan filter.
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Ubah filter pencarian atau buat dokumen SK baru.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3 font-bold">Satuan Pendidikan</th>
                  <th className="px-4 py-3 font-bold">Nomor & Jenis SK</th>
                  <th className="px-4 py-3 font-bold">Tanggal & Berlaku</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-5 py-3 text-right font-bold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {documents.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-slate-900">{doc.school.name}</div>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        <JenjangBadge jenjang={doc.school.jenjang} />
                        <StatusSekolahBadge status={doc.school.statusSekolah} />
                        <span className="text-xs text-slate-500">
                          Kec. {doc.school.district.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <JenisSkBadge jenis={doc.jenisSk} />
                        <span className="text-[11px] font-semibold text-slate-500">
                          ({doc.tipePermohonan})
                        </span>
                      </div>
                      <div className="text-xs font-mono font-semibold text-slate-800 mt-1">
                        {doc.skNumber}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        QR: {doc.verificationCode}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs whitespace-nowrap">
                      <div className="text-slate-800 font-medium">
                        Terbit: {formatTanggalID(doc.issuedDate)}
                      </div>
                      <div className="text-slate-500 mt-0.5">
                        {doc.validUntil
                          ? `s.d. ${formatTanggalID(doc.validUntil)}`
                          : "Selama memenuhi ketentuan"}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <WorkflowBadge status={doc.workflowStatus} />
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/sk/${doc.id}`}
                          title="Pratinjau, Workflow & Cetak"
                          className="inline-flex items-center gap-1 rounded-lg bg-[#111315] hover:bg-[#272A30] text-white text-xs font-bold px-2.5 py-1.5 transition"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Detail
                        </Link>
                        {doc.workflowStatus !== "TERBIT" && (
                          <Link
                            href={`/sk/buat?editId=${doc.id}`}
                            title="Sunting SK"
                            className="inline-flex items-center rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 p-1.5"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </Link>
                        )}
                        <a
                          href={`/api/sk/${doc.id}/docx`}
                          title="Unduh Word (.docx)"
                          className="inline-flex items-center rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-800 p-1.5"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </a>
                        {doc.jenisSk === "OPERASIONAL" && doc.workflowStatus === "TERBIT" && (
                          <Link
                            href={`/sk/buat?renewFrom=${doc.id}`}
                            title="Perpanjang SK Operasional"
                            className="inline-flex items-center rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 p-1.5"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
