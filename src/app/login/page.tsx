"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, Lock, Mail, ArrowRight, Sparkles, CheckCircle2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function doLogin(targetEmail: string, targetPassword: string) {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, password: targetPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal masuk.");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Terjadi kesalahan jaringan.");
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    doLogin(email, password);
  }

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#111315] flex flex-col">
      {/* Top White Floating Header Bar */}
      <header className="h-14 bg-white/95 backdrop-blur border-b border-[#E8EAEF] px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img
            src="/assets/logo-sipendik-icon.png"
            alt="Lambang Kabupaten Nunukan"
            className="h-8 w-auto object-contain"
          />
          <div className="leading-tight">
            <div className="text-xs font-extrabold tracking-tight text-[#111315]">SI-PENDIK</div>
            <div className="text-[10px] font-medium text-[#6B7280]">Dinas Pendidikan • Kab. Nunukan</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/permohonan"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#F4F5F7] px-3.5 py-1.5 text-xs font-semibold text-[#374151] transition"
          >
            Portal Pemohon
          </Link>
          <Link
            href="/verifikasi"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] hover:bg-[#272A30] text-white px-3.5 py-1.5 text-xs font-semibold transition"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#C7F464]" />
            Cek QR SK
          </Link>
        </div>
      </header>

      <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 lg:py-12 grid lg:grid-cols-12 gap-6 items-center">
        {/* Left Clean Light Hero Card */}
        <div className="lg:col-span-7 sentinel-card p-6 sm:p-10 flex flex-col justify-between gap-8">
          <div className="flex items-center gap-3.5">
            <img
              src="/assets/logo-sipendik-icon.png"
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

          <div className="flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-[#ECEEF2] text-xs text-[#6B7280]">
            <span>© 2026 Dinas Pendidikan Kabupaten Nunukan, Kalimantan Utara</span>
            <Link
              href="/verifikasi"
              className="inline-flex items-center gap-1.5 text-[#111315] hover:underline font-semibold"
            >
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Portal Cek Keaslian SK (Publik)
            </Link>
          </div>
        </div>

        {/* Right Login Panel */}
        <div className="lg:col-span-5 flex items-center justify-center">
          <div className="w-full max-w-md space-y-5">
            <div>
              <h2 className="text-2xl font-extrabold text-[#111315]">Masuk ke SI-PENDIK</h2>
              <p className="text-sm text-[#6B7280] mt-1">
                Gunakan akun pegawai Dinas Pendidikan Kabupaten Nunukan.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="sentinel-card p-6 space-y-4"
            >
              {error && (
                <div className="rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  {error}
                </div>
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
                {loading ? "Memverifikasi..." : "Masuk Sistem"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="sentinel-card p-4 space-y-2.5">
              <div className="text-xs font-extrabold text-[#111315]">
                Untuk Sekolah &amp; Yayasan Pemohon
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login-pemohon"
                  className="flex items-center justify-center gap-1.5 rounded-full bg-[#C7F464] hover:bg-[#b8ec4f] text-[#1A2E05] font-bold text-xs py-2.5 px-3 text-center transition"
                >
                  Login / Daftar Pemohon
                </Link>
                <Link
                  href="/permohonan/lacak"
                  className="flex items-center justify-center gap-1.5 rounded-full bg-[#F4F5F7] hover:bg-[#E8EAEF] text-[#111315] font-bold text-xs py-2.5 px-3 text-center transition"
                >
                  Lacak Pengajuan
                </Link>
              </div>
              <div className="text-center pt-1">
                <Link
                  href="/verifikasi"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#374151] hover:text-[#111315] hover:underline"
                >
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Cek Keaslian QR SK Izin →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
