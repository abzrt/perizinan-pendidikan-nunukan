"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Inbox,
  Search,
  FileText,
  ExternalLink,
  CheckCircle2,
  RotateCcw,
  XCircle,
  Sparkles,
  Phone,
  Building2,
  MapPin,
  Clock,
} from "lucide-react";
import { APPLICATION_STATUS_META, formatTanggalID } from "@/lib/constants";
import {
  JenjangBadge,
  JenisSkBadge,
  StatusSekolahBadge,
} from "@/components/StatusBadge";
import { RekapPendaftarPanel } from "@/components/RekapPendaftarPanel";

interface PermitApp {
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
  schoolName: string;
  npsn: string;
  principalName: string;
  village: string;
  address: string;
  foundationName: string;
  aktaNotarisNo: string;
  notarisName: string;
  skKemenkumhamNo: string;
  suratPermohonanNo: string;
  suratPermohonanDate: string;
  rekomendasiCamatNo: string;
  rekomendasiKadesNo: string;
  rekomendasiUptPpdmNo: string;
  nibNo: string;
  notes: string;
  status: string;
  adminNotes: string;
  createdAt: string;
  district: { name: string };
  documents: {
    id: string;
    docLabel: string;
    fileName: string;
    fileUrl: string;
    fileSize: number;
  }[];
  skDocument: {
    id: string;
    skNumber: string;
    workflowStatus: string;
    verificationCode: string;
  } | null;
}

export default function PermohonanMasukPage() {
  const router = useRouter();
  const [applications, setApplications] = useState<PermitApp[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<PermitApp | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [jenjangFilter, setJenjangFilter] = useState("ALL");

  const [adminNotes, setAdminNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [activeTab, setActiveTab] = useState<"VERIFIKASI" | "REKAP">("VERIFIKASI");

  const fetchList = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    if (jenjangFilter !== "ALL") params.set("jenjang", jenjangFilter);

    const res = await fetch(`/api/permohonan?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setApplications(data.applications || []);
      setCounts(data.counts || {});
      if (data.applications?.length) {
        setSelected((prev) => {
          const stillThere = data.applications.find(
            (a: PermitApp) => a.id === prev?.id
          );
          const pick = stillThere || data.applications[0];
          setAdminNotes(pick.adminNotes || "");
          return pick;
        });
      } else {
        setSelected(null);
      }
    }
    setLoading(false);
  }, [search, statusFilter, jenjangFilter]);

  useEffect(() => {
    const t = setTimeout(fetchList, 150);
    return () => clearTimeout(t);
  }, [fetchList]);

  async function updateStatus(newStatus: string) {
    if (!selected) return;
    setBusy(true);
    setFeedback("");
    const res = await fetch(`/api/permohonan/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus, adminNotes }),
    });
    setBusy(false);
    if (res.ok) {
      setFeedback(`Status permohonan ${selected.trackingCode} diperbarui ke ${newStatus}.`);
      fetchList();
    }
  }

  async function convertToSk() {
    if (!selected) return;
    setBusy(true);
    const res = await fetch(`/api/permohonan/${selected.id}/konversi`, {
      method: "POST",
    });
    const data = await res.json();
    setBusy(false);
    if (res.ok && data.redirectUrl) {
      router.push(data.redirectUrl);
    } else {
      setFeedback(data.error || "Gagal mengonversi permohonan.");
    }
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Inbox className="h-5 w-5 text-amber-600" />
            <h1 className="text-2xl font-extrabold text-slate-900">
              Permohonan SK Masuk (Online)
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Verifikasi pengajuan dari sekolah/yayasan dan konversi 1-klik menjadi Draft SK resmi
          </p>
        </div>
        <Link
          href="/permohonan"
          target="_blank"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold px-4 py-2.5 shadow-xs transition"
        >
          <ExternalLink className="h-3.5 w-3.5 text-[#111315]" />
          Buka Portal Pemohon Publik
        </Link>
      </div>

      {/* Tab Switcher: Verifikasi vs Rekapan Pendaftar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("VERIFIKASI")}
          className={`rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
            activeTab === "VERIFIKASI"
              ? "bg-[#111315] text-white shadow-xs"
              : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          Daftar &amp; Verifikasi Berkas
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("REKAP")}
          className={`rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
            activeTab === "REKAP"
              ? "bg-[#111315] text-white shadow-xs"
              : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          Rekapan Pendaftar ({applications.length})
        </button>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: "ALL", label: "Semua" },
          { key: "DIAJUKAN", label: `Baru Diajukan (${counts.DIAJUKAN || 0})` },
          { key: "DIPERIKSA", label: `Diverifikasi (${counts.DIPERIKSA || 0})` },
          { key: "PERBAIKAN", label: `Perbaikan (${counts.PERBAIKAN || 0})` },
          { key: "PROSES_SK", label: `Proses SK (${counts.PROSES_SK || 0})` },
          { key: "SELESAI", label: `SK Terbit (${counts.SELESAI || 0})` },
        ].map((pill) => (
          <button
            key={pill.key}
            onClick={() => setStatusFilter(pill.key)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition cursor-pointer ${
              statusFilter === pill.key
                ? "bg-[#111315] text-white border-[#111315]"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            }`}
          >
            {pill.label}
          </button>
        ))}
      </div>

      {/* Search & Jenjang Filter */}
      <div className="flex flex-wrap gap-2.5 bg-white rounded-2xl border border-slate-200 p-3.5 shadow-xs">
        <div className="flex-1 min-w-[220px] relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode registrasi, nama sekolah, pemohon, yayasan..."
            className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-xs"
          />
        </div>
        <select
          value={jenjangFilter}
          onChange={(e) => setJenjangFilter(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
        >
          <option value="ALL">Semua Jenjang</option>
          <option value="PAUD">PAUD</option>
          <option value="TK">TK</option>
          <option value="SD">SD</option>
          <option value="SMP">SMP</option>
        </select>
      </div>

      {feedback && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-800">
          {feedback}
        </div>
      )}

      {/* Master-Detail Grid */}
      {activeTab === "REKAP" ? (
        <RekapPendaftarPanel applications={applications} />
      ) : (
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Queue List */}
        <div className="lg:col-span-5 space-y-2.5 max-h-[75vh] overflow-y-auto pr-1">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-500 bg-white rounded-2xl border border-slate-200">
              Memuat permohonan masuk...
            </div>
          ) : applications.length === 0 ? (
            <div className="p-10 text-center bg-white rounded-2xl border border-slate-200">
              <div className="text-sm font-bold text-slate-700">
                Belum ada permohonan yang cocok.
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Pengajuan baru dari portal pemohon akan otomatis muncul di sini.
              </p>
            </div>
          ) : (
            applications.map((app) => {
              const meta =
                APPLICATION_STATUS_META[app.status] || APPLICATION_STATUS_META.DIAJUKAN;
              const active = selected?.id === app.id;
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => {
                    setSelected(app);
                    setAdminNotes(app.adminNotes || "");
                    setFeedback("");
                  }}
                  className={`w-full text-left rounded-2xl border p-4 transition cursor-pointer ${
                    active
                      ? "bg-blue-50/70 border-[#111315] ring-1 ring-[#111315]"
                      : "bg-white border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-extrabold text-[#111315]">
                      {app.trackingCode}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${meta.bg} ${meta.color} ${meta.border}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                      {meta.label}
                    </span>
                  </div>
                  <div className="font-extrabold text-sm text-slate-900 mt-1.5">
                    {app.schoolName}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                    <JenisSkBadge jenis={app.jenisSk} />
                    <JenjangBadge jenjang={app.jenjang} />
                    <StatusSekolahBadge status={app.statusSekolah} />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2">
                    <span>Kec. {app.district.name}</span>
                    <span>{formatTanggalID(app.createdAt)}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right Detail & Review Panel */}
        <div className="lg:col-span-7">
          {!selected ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs text-slate-500">
              Pilih salah satu permohonan di sisi kiri untuk meninjau berkas dan
              memprosesnya.
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-[#E8EAEF] shadow-[0_2px_10px_rgba(15,23,42,0.03)] overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-extrabold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-lg">
                      {selected.trackingCode}
                    </span>
                    <span className="text-xs text-slate-400">
                      • {formatTanggalID(selected.createdAt)}
                    </span>
                  </div>
                  <h2 className="text-lg font-extrabold text-slate-900 mt-2">
                    {selected.schoolName}
                  </h2>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                    <JenisSkBadge jenis={selected.jenisSk} />
                    <span className="text-xs font-bold text-slate-500">
                      ({selected.tipePermohonan})
                    </span>
                    <JenjangBadge jenjang={selected.jenjang} />
                    <StatusSekolahBadge status={selected.statusSekolah} />
                  </div>
                </div>

                {/* Primary Conversion CTA */}
                {selected.skDocument ? (
                  <Link
                    href={`/sk/${selected.skDocument.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 shadow transition"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Buka SK ({selected.skDocument.workflowStatus})
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={convertToSk}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#111315] hover:bg-[#272A30] text-white text-xs font-bold px-4 py-2.5 shadow cursor-pointer transition disabled:opacity-60"
                  >
                    <Sparkles className="h-4 w-4 text-amber-400" />
                    Konversi 1-Klik ke Draft SK →
                  </button>
                )}
              </div>

              <div className="p-6 space-y-5 text-xs">
                {/* Details Grid */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5">
                    <div className="font-extrabold text-slate-500 uppercase flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" />
                      Lokasi & Sekolah
                    </div>
                    <div>
                      <strong>NPSN:</strong> {selected.npsn || "Baru / Belum Ada"}
                    </div>
                    <div>
                      <strong>Kepala Sekolah:</strong> {selected.principalName || "-"}
                    </div>
                    <div>
                      <strong>Alamat:</strong> {selected.address}
                      {selected.village ? `, Desa/Kel. ${selected.village}` : ""}, Kec.{" "}
                      {selected.district.name}
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5">
                    <div className="font-extrabold text-slate-500 uppercase flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5" />
                      Pemohon & Surat
                    </div>
                    <div>
                      <strong>Pemohon:</strong> {selected.applicantName} (
                      {selected.applicantPosition || "-"})
                    </div>
                    <div>
                      <strong>WhatsApp / HP:</strong> {selected.applicantPhone}
                    </div>
                    <div>
                      <strong>No. Surat:</strong> {selected.suratPermohonanNo || "-"}{" "}
                      {selected.suratPermohonanDate
                        ? `(${formatTanggalID(selected.suratPermohonanDate)})`
                        : ""}
                    </div>
                    {selected.rekomendasiCamatNo && (
                      <div>
                        <strong>Rekomendasi Camat:</strong> {selected.rekomendasiCamatNo}
                      </div>
                    )}
                    {selected.rekomendasiKadesNo && (
                      <div>
                        <strong>Rekomendasi Kades/Lurah:</strong> {selected.rekomendasiKadesNo}
                      </div>
                    )}
                    {selected.rekomendasiUptPpdmNo && (
                      <div>
                        <strong>Rekomendasi UPT PPDM:</strong> {selected.rekomendasiUptPpdmNo}
                      </div>
                    )}
                    {selected.nibNo && (
                      <div>
                        <strong>Nomor NIB:</strong> {selected.nibNo}
                      </div>
                    )}
                  </div>
                </div>

                {selected.statusSekolah === "SWASTA" && (
                  <div className="rounded-xl bg-amber-50/50 border border-amber-200 p-3.5 space-y-1">
                    <div className="font-extrabold text-amber-900 uppercase flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5" />
                      Legalitas Yayasan Penyelenggara
                    </div>
                    <div>
                      <strong>Yayasan:</strong> {selected.foundationName || "-"}
                    </div>
                    <div>
                      <strong>Akta Notaris:</strong> No. {selected.aktaNotarisNo || "-"} (
                      {selected.notarisName || "-"})
                    </div>
                    <div>
                      <strong>SK Kemenkumham:</strong> {selected.skKemenkumhamNo || "-"}
                    </div>
                  </div>
                )}

                {selected.notes && (
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                    <div className="font-extrabold text-slate-500 uppercase mb-1">
                      Keterangan Pemohon
                    </div>
                    <p className="text-slate-700 whitespace-pre-line">{selected.notes}</p>
                  </div>
                )}

                {/* Uploaded Files */}
                <div>
                  <div className="font-extrabold text-slate-500 uppercase mb-2 flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5" />
                    Lampiran Berkas Pemohon ({selected.documents.length})
                  </div>
                  {selected.documents.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-slate-400">
                      Pemohon belum mengunggah file lampiran.
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-2 gap-2">
                      {selected.documents.map((doc) => (
                        <a
                          key={doc.id}
                          href={doc.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-xl border border-slate-200 hover:border-[#111315] bg-slate-50 hover:bg-blue-50/50 p-3 flex items-center justify-between gap-2 transition"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-slate-800 truncate">
                              {doc.docLabel}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {doc.fileName} ({Math.round(doc.fileSize / 1024)} KB)
                            </div>
                          </div>
                          <ExternalLink className="h-3.5 w-3.5 text-[#111315] shrink-0" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                {/* Staff Review & Status Update Box */}
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <div className="font-extrabold text-slate-700 uppercase">
                    Catatan Verifikasi & Pembaruan Status (Tampil di Pelacakan Pemohon)
                  </div>
                  <textarea
                    rows={3}
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="Tuliskan jadwal visitasi, kelengkapan berkas yang kurang, atau keterangan tindak lanjut..."
                    className="w-full rounded-xl border border-slate-300 p-3 text-xs"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => updateStatus("DIPERIKSA")}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold px-3.5 py-2 cursor-pointer transition"
                    >
                      <Clock className="h-3.5 w-3.5" />
                      Tandai Sedang Diverifikasi
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => updateStatus("PERBAIKAN")}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-bold px-3.5 py-2 cursor-pointer transition"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Minta Perbaikan Berkas
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => updateStatus("DITOLAK")}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 text-xs font-bold px-3.5 py-2 cursor-pointer transition"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Tolak
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      )}
    </div>
  );
}
