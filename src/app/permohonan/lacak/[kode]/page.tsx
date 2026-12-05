"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileText,
  Upload,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { APPLICATION_STATUS_META, formatTanggalID } from "@/lib/constants";
import { JenjangBadge, JenisSkBadge, StatusSekolahBadge } from "@/components/StatusBadge";
import { prepareUploadFile, type FileConvertResult } from "@/lib/file-converter";

interface ApplicationDetail {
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
  schoolName: string;
  npsn: string;
  principalName: string;
  village: string;
  address: string;
  foundationName: string;
  suratPermohonanNo: string;
  status: string;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
  district: { name: string };
  documents: {
    id: string;
    docLabel: string;
    fileName: string;
    fileUrl: string;
    createdAt: string;
  }[];
  skDocument: {
    id: string;
    skNumber: string;
    verificationCode: string;
    workflowStatus: string;
    issuedDate: string;
    validUntil: string | null;
  } | null;
}

const PROGRESS_STEPS = [
  { key: "DIAJUKAN", label: "Permohonan Diterima" },
  { key: "DIPERIKSA", label: "Verifikasi & Visitasi" },
  { key: "PROSES_SK", label: "Penyusunan SK" },
  { key: "SELESAI", label: "SK Resmi Terbit" },
];

export default function LacakPermohonanDetailPage({
  params,
}: {
  params: Promise<{ kode: string }>;
}) {
  const { kode } = use(params);
  const [app, setApp] = useState<ApplicationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // Upload revision state
  const [revFile, setRevFile] = useState<File | null>(null);
  const [revConvertNotice, setRevConvertNotice] = useState<FileConvertResult | null>(null);
  const [revConverting, setRevConverting] = useState(false);
  const [revLabel, setRevLabel] = useState("Berkas Perbaikan / Tambahan");
  const [revNote, setRevNote] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState("");

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/permohonan/lacak/${encodeURIComponent(kode)}`);
    if (!res.ok) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    const data = await res.json();
    setApp(data.application);
    setNotFound(false);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kode]);

  async function handleUploadRevision(e: React.FormEvent) {
    e.preventDefault();
    if (!revFile) return;
    setUploading(true);
    setUploadMsg("");

    const fd = new FormData();
    fd.append("file", revFile);
    fd.append("docLabel", revLabel);
    fd.append("applicantNote", revNote);

    const res = await fetch(`/api/permohonan/lacak/${encodeURIComponent(kode)}`, {
      method: "POST",
      body: fd,
    });
    const data = await res.json();
    setUploading(false);
    if (res.ok) {
      setApp(data.application);
      setRevFile(null);
      setRevNote("");
      setUploadMsg("Berkas perbaikan berhasil diunggah! Permohonan Anda kembali dalam antrean pemeriksaan.");
    } else {
      setUploadMsg(data.error || "Gagal mengunggah berkas.");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center text-sm text-slate-500">
        Mencari data permohonan...
      </div>
    );
  }

  if (notFound || !app) {
    return (
      <div className="min-h-screen bg-slate-100 py-14 px-4">
        <div className="max-w-lg mx-auto bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-lg">
          <XCircle className="h-12 w-12 text-rose-600 mx-auto mb-3" />
          <h1 className="text-lg font-extrabold text-slate-900">
            Kode Registrasi Tidak Ditemukan
          </h1>
          <p className="text-sm text-slate-600 mt-2">
            Kode <span className="font-mono font-bold">{decodeURIComponent(kode)}</span>{" "}
            tidak terdaftar pada Portal Perizinan Dinas Pendidikan Kabupaten Nunukan.
          </p>
          <Link
            href="/permohonan/lacak"
            className="inline-flex items-center gap-2 rounded-xl bg-[#111315] text-white text-xs font-bold px-5 py-2.5 mt-5"
          >
            <ArrowLeft className="h-4 w-4" />
            Coba Kode Lainnya
          </Link>
        </div>
      </div>
    );
  }

  const meta = APPLICATION_STATUS_META[app.status] || APPLICATION_STATUS_META.DIAJUKAN;
  const currentStepIndex =
    app.status === "SELESAI"
      ? 3
      : app.status === "PROSES_SK"
      ? 2
      : app.status === "DIPERIKSA" || app.status === "PERBAIKAN"
      ? 1
      : 0;

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <Link
            href="/permohonan/lacak"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#111315] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Lacak Tiket Lainnya
          </Link>
          <Link
            href="/permohonan"
            className="text-xs font-bold text-slate-600 hover:text-[#111315]"
          >
            + Ajukan Permohonan Baru
          </Link>
        </div>

        {/* Status Header Card */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-lg overflow-hidden">
          <div className="bg-[#111315] text-white px-7 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                Kode Registrasi Permohonan
              </div>
              <div className="text-2xl font-mono font-extrabold mt-0.5">
                {app.trackingCode}
              </div>
              <div className="text-xs text-slate-300 mt-1">
                Diajukan pada {formatTanggalID(app.createdAt)}
              </div>
            </div>
            <span
              className={`self-start sm:self-center inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-extrabold ${meta.bg} ${meta.color} ${meta.border}`}
            >
              <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
              {meta.label}
            </span>
          </div>

          <div className="p-7 space-y-6">
            {/* Visual Stepper */}
            {app.status !== "DITOLAK" && (
              <div className="grid grid-cols-4 gap-2">
                {PROGRESS_STEPS.map((st, idx) => {
                  const done = idx <= currentStepIndex;
                  return (
                    <div key={st.key} className="text-center">
                      <div
                        className={`h-2 rounded-full mb-2 ${
                          done ? "bg-emerald-500" : "bg-slate-200"
                        }`}
                      />
                      <div
                        className={`text-[11px] font-bold leading-tight ${
                          done ? "text-slate-900" : "text-slate-400"
                        }`}
                      >
                        {st.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <p className="text-sm text-slate-600 bg-slate-50 rounded-2xl p-4 border border-slate-200">
              {meta.description}
            </p>

            {/* Admin Notes Alert (if any) */}
            {app.adminNotes && (
              <div
                className={`rounded-2xl border p-4 flex items-start gap-3 ${
                  app.status === "PERBAIKAN" || app.status === "DITOLAK"
                    ? "bg-rose-50 border-rose-200 text-rose-900"
                    : "bg-blue-50 border-blue-200 text-slate-800"
                }`}
              >
                <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 text-rose-600" />
                <div>
                  <div className="text-xs font-extrabold uppercase">
                    Catatan Petugas Dinas Pendidikan
                  </div>
                  <p className="text-sm mt-1 leading-relaxed">{app.adminNotes}</p>
                </div>
              </div>
            )}

            {/* SK Terbit Banner */}
            {app.skDocument && app.skDocument.workflowStatus === "TERBIT" && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-6 w-6 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-extrabold uppercase text-emerald-800">
                      SK Resmi Telah Diterbitkan
                    </div>
                    <div className="text-sm font-bold text-slate-900 mt-0.5">
                      Nomor: {app.skDocument.skNumber}
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">
                      Kode QR Verifikasi:{" "}
                      <span className="font-mono font-bold">
                        {app.skDocument.verificationCode}
                      </span>
                    </div>
                  </div>
                </div>
                <Link
                  href={`/verifikasi/${app.skDocument.verificationCode}`}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2.5 transition"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Lihat Bukti SK Resmi
                </Link>
              </div>
            )}

            {/* Upload Perbaikan Box (if status === PERBAIKAN) */}
            {app.status === "PERBAIKAN" && (
              <form
                onSubmit={handleUploadRevision}
                className="rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/50 p-5 space-y-3"
              >
                <div className="flex items-center gap-2 text-amber-900 font-extrabold text-sm">
                  <Upload className="h-4 w-4 text-amber-600" />
                  Unggah Berkas Perbaikan / Susulan
                </div>
                <p className="text-xs text-slate-600">
                  Lampirkan file perbaikan (PDF/JPG/PNG/HEIC/DOCX/XLSX, Maks. 10 MB) sesuai catatan petugas agar
                  permohonan Anda segera diperiksa kembali.
                </p>
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    value={revLabel}
                    onChange={(e) => setRevLabel(e.target.value)}
                    placeholder="Nama Berkas (mis. Foto Papan Nama)"
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    type="file"
                    required
                    accept=".pdf,.jpg,.jpeg,.png,.webp,.heic,.heif,.doc,.docx,.xls,.xlsx"
                    onChange={async (e) => {
                      const f = e.target.files?.[0] || null;
                      if (!f) {
                        setRevFile(null);
                        setRevConvertNotice(null);
                        return;
                      }
                      setRevConverting(true);
                      const res = await prepareUploadFile(f);
                      setRevConverting(false);
                      setRevFile(res.file);
                      setRevConvertNotice(res.note ? res : null);
                      if (!res.ok) e.target.value = "";
                    }}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs"
                  />
                </div>
                {revConverting && (
                  <div className="text-xs font-semibold text-amber-700">
                    Mengonversi &amp; mengompres file agar &le; 10 MB...
                  </div>
                )}
                {revConvertNotice?.note && (
                  <div
                    className={`rounded-xl border px-3 py-2 text-xs ${
                      revConvertNotice.ok
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                        : "border-amber-300 bg-amber-50 text-amber-900"
                    }`}
                  >
                    <p className="font-semibold">{revConvertNotice.note}</p>
                    {revConvertNotice.needsOnlineConvert && revConvertNotice.converterUrl && (
                      <a
                        href={revConvertNotice.converterUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-1 text-xs font-bold text-white hover:bg-amber-700"
                      >
                        {revConvertNotice.converterLabel || "Konversi Online"} ↗
                      </a>
                    )}
                  </div>
                )}
                <input
                  value={revNote}
                  onChange={(e) => setRevNote(e.target.value)}
                  placeholder="Catatan tambahan dari pemohon (opsional)"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  disabled={uploading}
                  className="rounded-xl bg-[#111315] hover:bg-[#272A30] text-white text-xs font-bold px-5 py-2.5 cursor-pointer disabled:opacity-60"
                >
                  {uploading ? "Mengunggah..." : "Kirim Berkas Perbaikan"}
                </button>
              </form>
            )}

            {uploadMsg && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-800">
                {uploadMsg}
              </div>
            )}

            {/* School & Applicant Summary */}
            <div>
              <h2 className="text-xs font-extrabold uppercase text-slate-500 mb-3">
                Rincian Permohonan Satuan Pendidikan
              </h2>
              <div className="rounded-2xl border border-slate-200 divide-y divide-slate-100 text-xs">
                <div className="p-3.5 grid grid-cols-3 gap-2">
                  <span className="text-slate-500">Satuan Pendidikan</span>
                  <span className="col-span-2 font-bold text-slate-900">
                    {app.schoolName}
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      <JenisSkBadge jenis={app.jenisSk} />
                      <JenjangBadge jenjang={app.jenjang} />
                      <StatusSekolahBadge status={app.statusSekolah} />
                    </div>
                  </span>
                </div>
                <div className="p-3.5 grid grid-cols-3 gap-2">
                  <span className="text-slate-500">Alamat & Kecamatan</span>
                  <span className="col-span-2 text-slate-800">
                    {app.address}
                    {app.village ? `, Desa/Kel. ${app.village}` : ""}, Kec.{" "}
                    {app.district.name}, Kab. Nunukan
                  </span>
                </div>
                {app.statusSekolah === "SWASTA" && (
                  <div className="p-3.5 grid grid-cols-3 gap-2">
                    <span className="text-slate-500">Yayasan Penyelenggara</span>
                    <span className="col-span-2 font-semibold text-slate-800">
                      {app.foundationName || "-"}
                    </span>
                  </div>
                )}
                <div className="p-3.5 grid grid-cols-3 gap-2">
                  <span className="text-slate-500">Pemohon / Narahubung</span>
                  <span className="col-span-2 text-slate-800">
                    {app.applicantName} ({app.applicantPosition || "Pemohon"}) •{" "}
                    {app.applicantPhone}
                  </span>
                </div>
              </div>
            </div>

            {/* Uploaded Documents */}
            <div>
              <h2 className="text-xs font-extrabold uppercase text-slate-500 mb-2.5 flex items-center gap-1.5">
                <FileText className="h-4 w-4" />
                Berkas Terunggah ({app.documents.length})
              </h2>
              {app.documents.length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  Belum ada file lampiran yang diunggah.
                </p>
              ) : (
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {app.documents.map((doc) => (
                    <a
                      key={doc.id}
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-xl border border-slate-200 hover:border-[#111315] bg-slate-50 hover:bg-blue-50/40 p-3 flex items-center justify-between gap-2 transition"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-800 truncate">
                          {doc.docLabel}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {doc.fileName}
                        </div>
                      </div>
                      <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
