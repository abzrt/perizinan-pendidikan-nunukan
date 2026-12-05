"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  Lock,
  Mail,
  ArrowRight,
  Sparkles,
  User,
  Phone,
  LogIn,
  UserPlus,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [previewVerifyUrl, setPreviewVerifyUrl] = useState("");
  const [loading, setLoading] = useState(false);

  async function doLogin(targetEmail: string, targetPassword: string) {
    setError("");
    setSuccessMsg("");
    setPreviewVerifyUrl("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, password: targetPassword, portal: "PEMOHON" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal masuk.");
        setLoading(false);
        return;
      }
      if (data.user?.role === "PEMOHON") {
        router.push("/permohonan");
      } else {
        router.push("/dashboard");
      }
      router.refresh();
    } catch {
      setError("Terjadi kesalahan jaringan.");
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (mode === "login") {
      doLogin(email, password);
      return;
    }

    setError("");
    setSuccessMsg("");
    setPreviewVerifyUrl("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register-pemohon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mendaftar akun pemohon.");
        setLoading(false);
        return;
      }
      setSuccessMsg(data.message || "Tautan verifikasi telah dikirim ke email Anda.");
      if (data.previewVerifyUrl) {
        setPreviewVerifyUrl(data.previewVerifyUrl);
      }
      setMode("login");
      setPassword("");
    } catch {
      setError("Terjadi kesalahan jaringan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#111315] flex flex-col">
      {/* Top White Floating Header Bar */}
      <header className="h-14 bg-white/95 backdrop-blur border-b border-[#E8EAEF]">
        <div className="w-full h-full px-5 sm:px-8 lg:px-10 flex items-center justify-between">
          <div className="flex items-center gap-0.5 -ml-1.5">
            <img
              src="/assets/logo-sipendik-icon.png?v=3"
              alt="Logo SI-PENDIK"
              className="h-13 w-auto object-contain"
            />
            <span className="-ml-1 text-sm font-extrabold tracking-tight text-[#111315]">SI-PENDIK</span>
          </div>
          <Link
            href="/verifikasi"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] hover:bg-[#272A30] text-white px-3.5 py-1.5 text-xs font-semibold transition"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#C7F464]" />
            Cek QR SK
          </Link>
        </div>
      </header>

      <div className="flex-1 w-full px-5 sm:px-8 lg:px-10 py-8 lg:py-12 grid lg:grid-cols-12 gap-6 items-center">
        {/* Left Clean Light Hero Card */}
        <div className="lg:col-span-7 sentinel-card p-6 sm:p-10 flex flex-col justify-between gap-8">
          <div className="flex items-center gap-3.5">
            <img
              src="/assets/logo-nunukan.png?v=2"
              alt="Lambang Kabupaten Nunukan"
              className="h-12 w-auto object-contain shrink-0"
            />
            <div>
              <div className="text-[11px] font-bold tracking-widest text-[#6B7280] uppercase">
                Pemerintah Kabupaten Nunukan
              </div>
              <div className="text-base font-extrabold text-[#111315]">
                Dinas Pendidikan
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C7F464] text-[#1A2E05] px-3 py-1 text-[11px] font-bold">
                <Sparkles className="h-3 w-3" />
                SI-PENDIK • Tata Naskah Dinas Digital
              </span>
              <span className="inline-flex items-center rounded-full bg-[#FEF08A] text-[#422006] px-2.5 py-1 text-[11px] font-bold font-mono">
                21 Kecamatan
              </span>
              <span className="inline-flex items-center rounded-full bg-[#818CF8] text-white px-2.5 py-1 text-[11px] font-bold font-mono">
                PAUD • TK • SD • SMP
              </span>
            </div>

            <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight text-[#111315]">
              SI-PENDIK: Sistem Perizinan Satuan Pendidikan
            </h1>
            <p className="text-[#4B5563] text-sm lg:text-base leading-relaxed">
              Platform terpadu penyusunan, verifikasi berjenjang, dan penerbitan{" "}
              <strong className="text-[#111315]">SK Izin Pendirian</strong> serta{" "}
              <strong className="text-[#111315]">SK Izin Operasional</strong> untuk jenjang{" "}
              <strong className="text-[#111315]">PAUD, TK, SD, dan SMP</strong> (Negeri &amp;
              Swasta) di 21 Kecamatan se-Kabupaten Nunukan.
            </p>
          </div>

          <div className="pt-5 border-t border-[#ECEEF2] text-xs text-[#6B7280]">
            <span>© 2026 Dinas Pendidikan Kabupaten Nunukan, Kalimantan Utara</span>
          </div>
        </div>

        {/* Right Login Panel — Utama: Pemohon (Sekolah & Yayasan) */}
        <div className="lg:col-span-5 flex items-center justify-center">
          <div className="w-full max-w-md space-y-5">
            <div>
              <h2 className="text-2xl font-extrabold text-[#111315]">Masuk ke SI-PENDIK</h2>
              <p className="text-sm text-[#6B7280] mt-1">
                Masuk atau daftar akun pemohon sekolah &amp; yayasan untuk mengajukan SK.
              </p>
            </div>

            <div className="sentinel-card overflow-hidden">
              <div className="grid grid-cols-2 gap-1.5 p-2.5 border-b border-[#ECEEF2] bg-[#F8F9FB]">
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setError("");
                  }}
                  className={`py-2.5 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    mode === "login"
                      ? "bg-[#111315] text-white shadow-xs"
                      : "text-[#6B7280] hover:text-[#111315] hover:bg-white"
                  }`}
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Masuk Pemohon
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setError("");
                  }}
                  className={`py-2.5 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    mode === "register"
                      ? "bg-[#111315] text-white shadow-xs"
                      : "text-[#6B7280] hover:text-[#111315] hover:bg-white"
                  }`}
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Daftar Akun Baru
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {error && (
                  <div className="rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                    {error}
                  </div>
                )}

                {successMsg && (
                  <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-900 space-y-2">
                    <div className="font-extrabold">Pendaftaran Berhasil — Verifikasi Email Diperlukan</div>
                    <p className="leading-relaxed">{successMsg}</p>
                    {previewVerifyUrl && (
                      <div className="pt-1">
                        <Link
                          href={previewVerifyUrl}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] hover:bg-[#272A30] text-white font-bold px-3.5 py-1.5 text-xs transition"
                        >
                          Klik Link Verifikasi &amp; Aktifkan Akun →
                        </Link>
                      </div>
                    )}
                  </div>
                )}

                {mode === "register" && (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-[#374151] mb-1.5">
                        Nama Lengkap Pemohon / Ketua Yayasan *
                      </label>
                      <div className="relative">
                        <User className="h-4 w-4 text-[#8A909E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Contoh: Siti Aminah, S.Pd."
                          className="w-full rounded-full border border-[#E2E5EC] bg-[#F8F9FB] focus:bg-white pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#111315]/15 focus:border-[#111315] transition"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#374151] mb-1.5">
                        Nomor HP / WhatsApp Aktif
                      </label>
                      <div className="relative">
                        <Phone className="h-4 w-4 text-[#8A909E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="0812xxxxxxxx"
                          className="w-full rounded-full border border-[#E2E5EC] bg-[#F8F9FB] focus:bg-white pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#111315]/15 focus:border-[#111315] transition"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs font-bold text-[#374151] mb-1.5">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="h-4 w-4 text-[#8A909E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-full border border-[#E2E5EC] bg-[#F8F9FB] focus:bg-white pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#111315]/15 focus:border-[#111315] transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#374151] mb-1.5">
                    Kata Sandi
                  </label>
                  <div className="relative">
                    <Lock className="h-4 w-4 text-[#8A909E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-full border border-[#E2E5EC] bg-[#F8F9FB] focus:bg-white pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#111315]/15 focus:border-[#111315] transition"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 rounded-full bg-[#111315] hover:bg-[#272A30] text-white font-bold text-sm py-2.5 shadow-sm transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {loading
                    ? "Memverifikasi..."
                    : mode === "login"
                    ? "Masuk ke Portal Permohonan"
                    : "Daftar & Aktivasi Akun"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </div>

            <div className="sentinel-card p-4 space-y-2.5">
              <div className="text-xs font-extrabold text-[#111315]">
                Untuk Pegawai Dinas Pendidikan
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login-pegawai"
                  className="flex items-center justify-center gap-1.5 rounded-full bg-[#C7F464] hover:bg-[#b8ec4f] text-[#1A2E05] font-bold text-xs py-2.5 px-3 text-center transition"
                >
                  Login Pegawai / Admin
                </Link>
                <Link
                  href="/permohonan/lacak"
                  className="flex items-center justify-center gap-1.5 rounded-full bg-[#F4F5F7] hover:bg-[#E8EAEF] text-[#111315] font-bold text-xs py-2.5 px-3 text-center transition"
                >
                  Lacak Pengajuan
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
