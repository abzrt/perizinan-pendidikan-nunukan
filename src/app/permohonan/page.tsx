"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FileText,
  Upload,
  CheckCircle2,
  Search,
  ShieldCheck,
  LogIn,
  ArrowRight,
  ArrowLeft,
  Building2,
  School,
  Copy,
  Check,
  FileUp,
  Info,
} from "lucide-react";
import {
  APPLICATION_DOC_TYPES,
  SUB_JENJANG_BY_JENJANG,
} from "@/lib/constants";
import { prepareUploadFile, type FileConvertResult } from "@/lib/file-converter";

interface District {
  id: number;
  name: string;
}

export default function PortalPermohonanPage() {
  const router = useRouter();
  const [districts, setDistricts] = useState<District[]>([]);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [form, setForm] = useState({
    jenisSk: "PENDIRIAN",
    tipePermohonan: "BARU",
    jenjang: "PAUD",
    subJenjang: "KB",
    statusSekolah: "NEGERI",

    applicantName: "",
    applicantPosition: "Ketua Yayasan",
    applicantPhone: "",
    applicantEmail: "",
    applicantNik: "",
    applicantNpwp: "",

    schoolName: "",
    npsn: "",
    principalName: "",
    districtId: "",
    village: "",
    address: "",

    foundationName: "",
    aktaNotarisNo: "",
    aktaNotarisDate: "",
    notarisName: "",
    skKemenkumhamNo: "",
    skKemenkumhamDate: "",
    ketuaYayasan: "",

    suratPermohonanNo: "",
    suratPermohonanDate: "",
    rekomendasiCamatNo: "",
    rekomendasiKadesNo: "",
    rekomendasiUptPpdmNo: "",
    nibNo: "",
    statusTanah: "Hibah",
    notes: "",
  });

  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [fileNotices, setFileNotices] = useState<Record<string, FileConvertResult | null>>({});
  const [convertingKey, setConvertingKey] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => {
        if (!r.ok) router.replace("/login");
      })
      .catch(() => {});

    fetch("/api/master/bootstrap")
      .then((r) => r.json())
      .then((d) => {
        setDistricts(d.districts || []);
        if (d.districts?.[0]) {
          setForm((prev) => ({
            ...prev,
            districtId: prev.districtId || String(d.districts[0].id),
          }));
        }
      })
      .catch(() => {});
  }, []);

  const subOptions = SUB_JENJANG_BY_JENJANG[form.jenjang] || [
    { value: form.jenjang, label: form.jenjang },
  ];

  const relevantDocs = APPLICATION_DOC_TYPES.filter((d) => {
    if (d.requiredFor === "SWASTA") return form.statusSekolah === "SWASTA";
    if (d.requiredFor === "PERPANJANGAN") return form.tipePermohonan !== "BARU";
    return true;
  });

  function validateStep(target: number): boolean {
    setError("");
    if (target === 2) {
      if (!form.schoolName.trim() || !form.address.trim() || !form.districtId) {
        setError("Nama Satuan Pendidikan, Kecamatan, dan Alamat lengkap wajib diisi.");
        return false;
      }
      if (!form.applicantName.trim() || !form.applicantPhone.trim()) {
        setError("Nama Pemohon dan Nomor HP/WhatsApp wajib diisi.");
        return false;
      }
    }
    if (target === 3) {
      if (form.statusSekolah === "SWASTA" && !form.foundationName.trim()) {
        setError("Nama Yayasan / Badan Penyelenggara wajib diisi untuk sekolah Swasta.");
        return false;
      }
    }
    return true;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validateStep(2) || !validateStep(3)) return;

    setSubmitting(true);
    setError("");

    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));

      const res = await fetch("/api/permohonan", {
        method: "POST",
        body: fd,
      });
      const rawText = await res.text();
      let data: { error?: string; trackingCode?: string } = {};
      try {
        data = JSON.parse(rawText);
      } catch {
        data = {
          error:
            res.status === 413
              ? "Ukuran berkas melebihi batas pengiriman server (4,5 MB per file). Silakan kompres file terlebih dahulu."
              : `Server mengembalikan respons tidak valid (HTTP ${res.status}).`,
        };
      }

      if (!res.ok || !data.trackingCode) {
        setError(data.error || "Gagal mengirim permohonan.");
        setSubmitting(false);
        return;
      }

      // Unggah berkas satu per satu agar tidak melebihi batas payload 4,5 MB & timeout Vercel
      const fileEntries = Object.entries(files).filter(([, f]) => Boolean(f)) as [string, File][];
      for (const [docKey, file] of fileEntries) {
        const docMeta = APPLICATION_DOC_TYPES.find((d) => d.key === docKey);
        const docLabel =
          docKey === "SURAT_KEPEMILIKAN_TANAH" && form.statusTanah
            ? `${docMeta?.label || docKey} (${form.statusTanah})`
            : docMeta?.label || docKey;

        const fileFd = new FormData();
        fileFd.append("file", file);
        fileFd.append("docType", docKey);
        fileFd.append("docLabel", docLabel);

        const upRes = await fetch(
          `/api/permohonan/lacak/${encodeURIComponent(data.trackingCode)}`,
          { method: "POST", body: fileFd }
        );
        if (!upRes.ok) {
          const upRaw = await upRes.text();
          let upErr = "";
          try {
            upErr = JSON.parse(upRaw)?.error || "";
          } catch {
            upErr =
              upRes.status === 413
                ? `File "${docLabel}" melebihi batas kirim server (4,5 MB). Permohonan tersimpan (${data.trackingCode}); silakan kompres file lalu unggah ulang lewat menu Lacak.`
                : `Gagal mengunggah "${docLabel}" (HTTP ${upRes.status}).`;
          }
          setError(upErr || `Gagal mengunggah "${docLabel}".`);
          setSubmitting(false);
          return;
        }
      }

      setSubmittedCode(data.trackingCode);
    } catch {
      setError("Terjadi kesalahan jaringan saat mengirim berkas.");
    } finally {
      setSubmitting(false);
    }
  }

  function copyCode() {
    if (!submittedCode) return;
    navigator.clipboard.writeText(submittedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#111315] flex flex-col">
      {/* Top White Floating Header Bar (Sentinel Style) */}
      <header className="bg-white/95 backdrop-blur border-b border-[#E8EAEF] sticky top-0 z-30">
        <div className="w-full px-5 sm:px-8 lg:px-10 h-14 flex items-center justify-between gap-4">
          <Link href="/permohonan" className="flex items-center gap-0.5 -ml-1.5 min-w-0">
            <img
              src="/assets/logo-sipendik-icon.png?v=3"
              alt="Logo SI-PENDIK"
              className="h-13 w-auto object-contain shrink-0"
            />
            <span className="-ml-1 text-sm font-extrabold tracking-tight text-[#111315] truncate">
              SI-PENDIK
            </span>
          </Link>

          <nav className="flex items-center gap-2 text-xs font-semibold">
            <Link
              href="/permohonan/lacak"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#F4F5F7] text-[#374151] px-3.5 py-1.5 transition"
            >
              <Search className="h-3.5 w-3.5 text-[#6B7280]" />
              <span className="hidden sm:inline">Lacak Permohonan</span>
              <span className="sm:hidden">Lacak</span>
            </Link>
            <Link
              href="/verifikasi"
              className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#F4F5F7] text-[#374151] px-3.5 py-1.5 transition"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Cek QR SK
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] hover:bg-[#272A30] text-white px-3.5 py-1.5 transition"
            >
              <LogIn className="h-3.5 w-3.5" />
              Portal Pegawai
            </Link>
          </nav>
        </div>
      </header>

      {/* Clean Light Hero Strip */}
      <section className="pt-6 sm:pt-8 px-5 sm:px-8 lg:px-10">
        <div className="w-full sentinel-card p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center rounded-full bg-[#C7F464] text-[#1A2E05] px-3 py-1 text-[11px] font-bold">
              Layanan Perizinan Online
            </span>
            <span className="inline-flex items-center rounded-full bg-[#FEF08A] text-[#422006] px-2.5 py-1 text-[11px] font-bold font-mono">
              PAUD • TK • SD • SMP
            </span>
            <span className="inline-flex items-center rounded-full bg-[#818CF8] text-white px-2.5 py-1 text-[11px] font-bold">
              Negeri &amp; Swasta
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111315]">
            Pengajuan SK Izin Pendirian &amp; SK Izin Operasional Satuan Pendidikan
          </h1>
          <p className="text-sm text-[#6B7280] mt-2 max-w-3xl leading-relaxed">
            Ajukan permohonan baru, perpanjangan, atau perubahan izin satuan pendidikan
            se-Kabupaten Nunukan secara daring. Pantau status verifikasi hingga SK resmi
            diterbitkan menggunakan kode registrasi Anda.
          </p>

          {/* 4-Step Flow Indicator (Sentinel Pill Nodes) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
            {[
              { n: "01", t: "Isi Formulir", d: "Data sekolah & penyelenggara", dot: "bg-[#BAE6FD]" },
              { n: "02", t: "Unggah Berkas", d: "Proposal, Akta, & Sarpras", dot: "bg-[#FEF08A]" },
              { n: "03", t: "Verifikasi & Visitasi", d: "Pemeriksaan Tim Teknis Dinas", dot: "bg-[#818CF8]" },
              { n: "04", t: "SK Resmi Terbit", d: "Tersedia QR Verifikasi Asli", dot: "bg-[#C7F464]" },
            ].map((item) => (
              <div
                key={item.n}
                className="rounded-2xl bg-[#F8F9FB] border border-[#ECEEF2] p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center rounded-md bg-[#111315] text-white text-[10px] font-bold font-mono px-2 py-0.5">
                    {item.n}
                  </span>
                  <span className={`h-2.5 w-2.5 rounded-full ${item.dot}`} />
                </div>
                <div className="text-xs font-bold text-[#111315] mt-2">{item.t}</div>
                <div className="text-[11px] text-[#6B7280] mt-0.5">{item.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 w-full px-5 sm:px-8 lg:px-10 py-5 sm:py-8">
        {submittedCode ? (
          /* SUCCESS RECEIPT CARD */
          <div className="bg-white rounded-3xl border border-emerald-200 shadow-xl overflow-hidden">
            <div className="bg-emerald-700 text-white p-7 flex items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-200">
                  Permohonan Berhasil Dikirim
                </div>
                <h2 className="text-xl font-extrabold mt-0.5">
                  Bukti Registrasi Pengajuan SK Perizinan
                </h2>
              </div>
            </div>

            <div className="p-7 space-y-6">
              <p className="text-sm text-slate-600 leading-relaxed">
                Terima kasih, permohonan{" "}
                <strong>
                  {form.jenisSk === "PENDIRIAN"
                    ? "SK Izin Pendirian"
                    : "SK Izin Operasional"}
                </strong>{" "}
                untuk <strong>{form.schoolName}</strong> telah masuk ke sistem Dinas
                Pendidikan Kabupaten Nunukan. Simpan kode registrasi di bawah ini untuk
                melacak proses verifikasi:
              </p>

              <div className="rounded-2xl bg-slate-50 border-2 border-dashed border-[#111315]/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-bold uppercase text-slate-500">
                    Kode Registrasi / Nomor Tiket
                  </div>
                  <div className="text-2xl sm:text-3xl font-mono font-extrabold text-[#111315] tracking-wider mt-1">
                    {submittedCode}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={copyCode}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-bold px-4 py-2.5 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-600" />
                      Tersalin!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Salin Kode
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href={`/permohonan/lacak/${submittedCode}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#111315] hover:bg-[#272A30] text-white text-sm font-bold px-5 py-3 shadow transition"
                >
                  <Search className="h-4 w-4 text-amber-400" />
                  Lacak Status Permohonan Sekarang
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedCode(null);
                    setStep(1);
                    setFiles({});
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-bold px-5 py-3 cursor-pointer"
                >
                  Ajukan Permohonan Lainnya
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* 4-STEP APPLICATION FORM */
          <div className="sentinel-card overflow-hidden">
            {/* Step Progress Bar (Sentinel Pill Tabs) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 border-b border-[#ECEEF2] bg-[#F8F9FB]">
              {[
                { n: 1, label: "1. Jenis Layanan" },
                { n: 2, label: "2. Sekolah & Pemohon" },
                { n: 3, label: "3. Yayasan & Surat" },
                { n: 4, label: "4. Unggah Berkas" },
              ].map((s) => (
                <button
                  key={s.n}
                  type="button"
                  onClick={() => {
                    if (s.n < step) setStep(s.n as 1 | 2 | 3 | 4);
                  }}
                  className={`py-2.5 px-3 rounded-full text-xs font-bold transition ${
                    step === s.n
                      ? "bg-[#111315] text-white shadow-xs"
                      : step > s.n
                      ? "bg-[#C7F464] text-[#1A2E05] cursor-pointer hover:opacity-90"
                      : "bg-white text-[#8A909E] border border-[#E8EAEF]"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="p-4 sm:p-8 space-y-6">
              {error && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-bold text-rose-700">
                  {error}
                </div>
              )}

              {/* STEP 1: KLASIFIKASI LAYANAN */}
              {step === 1 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      Pilih Jenis Perizinan & Jenjang Satuan Pendidikan
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Formulir dan daftar berkas persyaratan akan menyesuaikan pilihan Anda.
                    </p>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    {[
                      {
                        value: "PENDIRIAN",
                        title: "SK Izin Pendirian",
                        desc: "Untuk pendirian satuan pendidikan baru (PAUD, TK, SD, atau SMP).",
                      },
                      {
                        value: "OPERASIONAL",
                        title: "SK Izin Operasional",
                        desc: "Izin penyelenggaraan pembelajaran baru maupun perpanjangan izin aktif.",
                      },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setForm({ ...form, jenisSk: opt.value })}
                        className={`text-left rounded-2xl border p-4 transition cursor-pointer ${
                          form.jenisSk === opt.value
                            ? "border-[#111315] bg-blue-50/70 ring-2 ring-[#111315]/20"
                            : "border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center gap-2 font-extrabold text-sm text-slate-900">
                          <FileText className="h-4 w-4 text-[#111315]" />
                          {opt.title}
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{opt.desc}</p>
                      </button>
                    ))}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Tipe Permohonan
                      </label>
                      <select
                        value={form.tipePermohonan}
                        onChange={(e) =>
                          setForm({ ...form, tipePermohonan: e.target.value })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
                      >
                        <option value="BARU">Permohonan Baru</option>
                        <option value="PERPANJANGAN">Perpanjangan Izin</option>
                        <option value="PERUBAHAN">Perubahan Data / Nama Sekolah</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Status Satuan Pendidikan
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {(["NEGERI", "SWASTA"] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setForm({ ...form, statusSekolah: st })}
                            className={`rounded-xl border py-2.5 text-xs font-bold cursor-pointer transition ${
                              form.statusSekolah === st
                                ? "border-[#111315] bg-[#111315] text-white"
                                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            {st === "NEGERI" ? "Negeri" : "Swasta"}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Jenjang Pendidikan
                      </label>
                      <select
                        value={form.jenjang}
                        onChange={(e) => {
                          const j = e.target.value;
                          const firstSub = SUB_JENJANG_BY_JENJANG[j]?.[0]?.value || j;
                          setForm({ ...form, jenjang: j, subJenjang: firstSub });
                        }}
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
                      >
                        <option value="PAUD">PAUD (KB / TPA / SPS)</option>
                        <option value="TK">TK (Taman Kanak-Kanak)</option>
                        <option value="SD">SD (Sekolah Dasar)</option>
                        <option value="SMP">SMP (Sekolah Menengah Pertama)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Bentuk Satuan Pendidikan
                      </label>
                      <select
                        value={form.subJenjang}
                        onChange={(e) => setForm({ ...form, subJenjang: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
                      >
                        {subOptions.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#111315] hover:bg-[#272A30] text-white text-xs font-bold px-5 py-2.5 cursor-pointer"
                    >
                      Lanjut: Identitas Sekolah & Pemohon
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: IDENTITAS SEKOLAH & PEMOHON */}
              {step === 2 && (
                <div className="space-y-5">
                  <div className="flex items-center gap-2 text-[#111315]">
                    <School className="h-5 w-5" />
                    <h2 className="text-base font-extrabold text-slate-900">
                      Identitas Satuan Pendidikan & Pemohon
                    </h2>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Nama Satuan Pendidikan *
                      </label>
                      <input
                        required
                        value={form.schoolName}
                        onChange={(e) => setForm({ ...form, schoolName: e.target.value })}
                        placeholder="Contoh: KB Tunas Harapan Nunukan / SD Swasta ..."
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        NPSN (Kosongkan jika pendirian baru)
                      </label>
                      <input
                        value={form.npsn}
                        onChange={(e) => setForm({ ...form, npsn: e.target.value })}
                        placeholder="8 digit NPSN"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Nama Kepala Sekolah / Pengelola
                      </label>
                      <input
                        value={form.principalName}
                        onChange={(e) =>
                          setForm({ ...form, principalName: e.target.value })
                        }
                        placeholder="Nama lengkap beserta gelar"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Kecamatan (Kabupaten Nunukan) *
                      </label>
                      <select
                        required
                        value={form.districtId}
                        onChange={(e) => setForm({ ...form, districtId: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
                      >
                        {districts.map((d) => (
                          <option key={d.id} value={d.id}>
                            Kec. {d.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Desa / Kelurahan
                      </label>
                      <input
                        value={form.village}
                        onChange={(e) => setForm({ ...form, village: e.target.value })}
                        placeholder="Contoh: Nunukan Timur / Sungai Nyamuk"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Alamat Lengkap Sekolah (Jalan / RT / RW) *
                      </label>
                      <input
                        required
                        value={form.address}
                        onChange={(e) => setForm({ ...form, address: e.target.value })}
                        placeholder="Contoh: Jl. Ujang Dewa RT 04 No. 18"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <h3 className="text-xs font-extrabold uppercase text-slate-500">
                      Identitas Pemohon / Narahubung
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Nama Lengkap Pemohon *
                        </label>
                        <input
                          required
                          value={form.applicantName}
                          onChange={(e) =>
                            setForm({ ...form, applicantName: e.target.value })
                          }
                          placeholder="Nama pemohon yang dapat dihubungi"
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Jabatan Pemohon
                        </label>
                        <input
                          value={form.applicantPosition}
                          onChange={(e) =>
                            setForm({ ...form, applicantPosition: e.target.value })
                          }
                          placeholder="Ketua Yayasan / Kepala Sekolah / Operator"
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Nomor HP / WhatsApp Aktif *
                        </label>
                        <input
                          required
                          value={form.applicantPhone}
                          onChange={(e) =>
                            setForm({ ...form, applicantPhone: e.target.value })
                          }
                          placeholder="0812xxxxxxxx"
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Alamat Email
                        </label>
                        <input
                          type="email"
                          value={form.applicantEmail}
                          onChange={(e) =>
                            setForm({ ...form, applicantEmail: e.target.value })
                          }
                          placeholder="email@sekolah.sch.id"
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          NIK
                        </label>
                        <input
                          value={form.applicantNik}
                          onChange={(e) =>
                            setForm({ ...form, applicantNik: e.target.value })
                          }
                          placeholder="16 digit NIK"
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          No. NPWP
                        </label>
                        <input
                          value={form.applicantNpwp}
                          onChange={(e) =>
                            setForm({ ...form, applicantNpwp: e.target.value })
                          }
                          placeholder="Contoh: 00.000.000.0-000.000"
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700 cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Kembali
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (validateStep(2)) setStep(3);
                      }}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#111315] hover:bg-[#272A30] text-white text-xs font-bold px-5 py-2.5 cursor-pointer"
                    >
                      Lanjut: Legalitas & Surat
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: YAYASAN & SURAT PERMOHONAN */}
              {step === 3 && (
                <div className="space-y-5">
                  {form.statusSekolah === "SWASTA" ? (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-amber-700">
                        <Building2 className="h-5 w-5" />
                        <h2 className="text-base font-extrabold text-slate-900">
                          Data Legalitas Yayasan / Badan Penyelenggara (Swasta)
                        </h2>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Nama Yayasan / Badan Hukum *
                          </label>
                          <input
                            required
                            value={form.foundationName}
                            onChange={(e) =>
                              setForm({ ...form, foundationName: e.target.value })
                            }
                            placeholder="Contoh: Yayasan Pendidikan Tunas Perbatasan Nunukan"
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Nomor Akta Notaris
                          </label>
                          <input
                            value={form.aktaNotarisNo}
                            onChange={(e) =>
                              setForm({ ...form, aktaNotarisNo: e.target.value })
                            }
                            placeholder="Contoh: 14"
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Tanggal Akta Notaris
                          </label>
                          <input
                            type="date"
                            value={form.aktaNotarisDate}
                            onChange={(e) =>
                              setForm({ ...form, aktaNotarisDate: e.target.value })
                            }
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Nama Notaris
                          </label>
                          <input
                            value={form.notarisName}
                            onChange={(e) =>
                              setForm({ ...form, notarisName: e.target.value })
                            }
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Nama Ketua Yayasan
                          </label>
                          <input
                            value={form.ketuaYayasan}
                            onChange={(e) =>
                              setForm({ ...form, ketuaYayasan: e.target.value })
                            }
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Nomor SK Kemenkumham RI
                          </label>
                          <input
                            value={form.skKemenkumhamNo}
                            onChange={(e) =>
                              setForm({ ...form, skKemenkumhamNo: e.target.value })
                            }
                            placeholder="AHU-000xxxx.AH.01.04.Tahun 20xx"
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Tanggal SK Kemenkumham
                          </label>
                          <input
                            type="date"
                            value={form.skKemenkumhamDate}
                            onChange={(e) =>
                              setForm({ ...form, skKemenkumhamDate: e.target.value })
                            }
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-blue-50 border border-blue-200 p-4 flex items-start gap-3">
                      <Info className="h-5 w-5 text-[#111315] shrink-0 mt-0.5" />
                      <div className="text-xs text-slate-700 leading-relaxed">
                        <strong>Satuan Pendidikan Negeri:</strong> Penyelenggara otomatis
                        tercatat atas nama <strong>Pemerintah Kabupaten Nunukan</strong>.
                        Silakan lengkapi informasi surat pengantar permohonan di bawah.
                      </div>
                    </div>
                  )}

                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <h3 className="text-xs font-extrabold uppercase text-slate-500">
                      Surat Permohonan & Keterangan Tambahan
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Nomor Surat Permohonan
                        </label>
                        <input
                          value={form.suratPermohonanNo}
                          onChange={(e) =>
                            setForm({ ...form, suratPermohonanNo: e.target.value })
                          }
                          placeholder="Contoh: 012/YYS/XI/2026"
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Tanggal Surat Permohonan
                        </label>
                        <input
                          type="date"
                          value={form.suratPermohonanDate}
                          onChange={(e) =>
                            setForm({ ...form, suratPermohonanDate: e.target.value })
                          }
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Nomor Surat Rekomendasi dari Camat
                        </label>
                        <input
                          value={form.rekomendasiCamatNo}
                          onChange={(e) =>
                            setForm({ ...form, rekomendasiCamatNo: e.target.value })
                          }
                          placeholder="Contoh: 420/018/Camat-Nnk/XI/2026"
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Nomor Surat Rekomendasi dari Kepala Desa / Lurah
                        </label>
                        <input
                          value={form.rekomendasiKadesNo}
                          onChange={(e) =>
                            setForm({ ...form, rekomendasiKadesNo: e.target.value })
                          }
                          placeholder="Contoh: 420/009/Desa/XI/2026"
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Nomor Surat Rekomendasi dari UPT PPDM Disdik
                        </label>
                        <input
                          value={form.rekomendasiUptPpdmNo}
                          onChange={(e) =>
                            setForm({ ...form, rekomendasiUptPpdmNo: e.target.value })
                          }
                          placeholder="Contoh: 400.3/014/UPT-PPDM/XI/2026"
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      {form.statusSekolah === "SWASTA" && (
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Nomor NIB (Nomor Induk Berusaha)
                          </label>
                          <input
                            value={form.nibNo}
                            onChange={(e) =>
                              setForm({ ...form, nibNo: e.target.value })
                            }
                            placeholder="Contoh: 1234567890123"
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                          />
                        </div>
                      )}
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Catatan / Keterangan Tambahan (Opsional)
                        </label>
                        <textarea
                          rows={3}
                          value={form.notes}
                          onChange={(e) => setForm({ ...form, notes: e.target.value })}
                          placeholder="Tuliskan informasi tambahan untuk petugas Dinas Pendidikan..."
                          className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700 cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Kembali
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (validateStep(3)) setStep(4);
                      }}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#111315] hover:bg-[#272A30] text-white text-xs font-bold px-5 py-2.5 cursor-pointer"
                    >
                      Lanjut: Unggah Berkas Persyaratan
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 4: UNGGAH BERKAS & KIRIM */}
              {step === 4 && (
                <div className="space-y-5">
                  <div className="flex items-center gap-2">
                    <Upload className="h-5 w-5 text-[#111315]" />
                    <div>
                      <h2 className="text-base font-extrabold text-slate-900">
                        Unggah Berkas Persyaratan (PDF / Gambar / Word / Excel, Maks. 10 MB)
                      </h2>
                      <p className="text-xs text-slate-500">
                        Mendukung PDF, JPG, PNG, WEBP, HEIC (iPhone), DOCX, dan XLSX. File
                        akan otomatis dikonversi &amp; dikompres langsung di dalam aplikasi.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {relevantDocs.map((doc) => {
                      const picked = files[doc.key];
                      return (
                        <div
                          key={doc.key}
                          className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                            picked
                              ? "border-emerald-300 bg-emerald-50/40"
                              : "border-slate-200 bg-slate-50/50"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-extrabold text-slate-900">
                              {doc.label}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {doc.desc}
                            </div>
                            {doc.key === "SURAT_KEPEMILIKAN_TANAH" && (
                              <div className="mt-2 flex items-center gap-2">
                                <span className="text-[11px] font-bold text-slate-700">
                                  Status Tanah:
                                </span>
                                <select
                                  value={form.statusTanah}
                                  onChange={(e) =>
                                    setForm({ ...form, statusTanah: e.target.value })
                                  }
                                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800"
                                >
                                  <option value="Hibah">Hibah</option>
                                  <option value="Pinjam Pakai">Pinjam Pakai</option>
                                  <option value="Milik Sendiri / Yayasan">
                                    Milik Sendiri / Yayasan
                                  </option>
                                </select>
                              </div>
                            )}
                            {picked && (
                              <div className="text-[11px] font-bold text-emerald-700 mt-1 truncate">
                                ✓ {picked.name} ({Math.round(picked.size / 1024)} KB)
                              </div>
                            )}
                            {convertingKey === doc.key && (
                              <div className="text-[11px] font-semibold text-amber-700 mt-1">
                                Mengonversi &amp; mengompres file agar &le; 10 MB...
                              </div>
                            )}
                            {fileNotices[doc.key]?.note && (
                              <div
                                className={`mt-1.5 rounded-lg border px-2.5 py-2 text-[11px] ${
                                  fileNotices[doc.key]?.ok
                                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                                    : "border-amber-300 bg-amber-50 text-amber-900"
                                }`}
                              >
                                <p className="font-semibold">{fileNotices[doc.key]?.note}</p>
                                {fileNotices[doc.key]?.needsOnlineConvert &&
                                  fileNotices[doc.key]?.converterUrl && (
                                    <a
                                      href={fileNotices[doc.key]!.converterUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-amber-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-amber-700"
                                    >
                                      {fileNotices[doc.key]?.converterLabel || "Konversi Online"} ↗
                                    </a>
                                  )}
                              </div>
                            )}
                          </div>
                          <label className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 text-xs font-bold px-3.5 py-2 cursor-pointer transition">
                            <FileUp className="h-3.5 w-3.5 text-[#111315]" />
                            {picked ? "Ganti File" : "Pilih File"}
                            <input
                              type="file"
                              accept=".pdf,.jpg,.jpeg,.png,.webp,.heic,.heif,.doc,.docx,.xls,.xlsx"
                              className="hidden"
                              onChange={async (e) => {
                                const f = e.target.files?.[0] || null;
                                if (!f) {
                                  setFiles((prev) => ({ ...prev, [doc.key]: null }));
                                  setFileNotices((prev) => ({ ...prev, [doc.key]: null }));
                                  return;
                                }
                                setConvertingKey(doc.key);
                                const res = await prepareUploadFile(f);
                                setConvertingKey(null);
                                setFiles((prev) => ({ ...prev, [doc.key]: res.file }));
                                setFileNotices((prev) => ({
                                  ...prev,
                                  [doc.key]: res.note ? res : null,
                                }));
                                if (!res.ok) e.target.value = "";
                              }}
                            />
                          </label>
                        </div>
                      );
                    })}
                  </div>

                  {/* Ringkasan Singkat */}
                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-xs space-y-1.5">
                    <div className="font-extrabold text-slate-700 uppercase">
                      Ringkasan Pengajuan
                    </div>
                    <div className="grid sm:grid-cols-2 gap-1.5 text-slate-600">
                      <div>
                        <strong>Layanan:</strong>{" "}
                        {form.jenisSk === "PENDIRIAN"
                          ? "SK Izin Pendirian"
                          : "SK Izin Operasional"}{" "}
                        ({form.tipePermohonan})
                      </div>
                      <div>
                        <strong>Jenjang/Status:</strong> {form.jenjang} ({form.subJenjang}) —{" "}
                        {form.statusSekolah}
                      </div>
                      <div>
                        <strong>Sekolah:</strong> {form.schoolName}
                      </div>
                      <div>
                        <strong>Pemohon:</strong> {form.applicantName} ({form.applicantPhone})
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700 cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Kembali
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-6 py-2.5 shadow-md cursor-pointer disabled:opacity-60 transition"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {submitting ? "Mengirim Permohonan..." : "Kirim Permohonan SK"}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
