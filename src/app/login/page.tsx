"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, Lock, Mail, ArrowRight, Sparkles, CheckCircle2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@disdik.nunukankab.go.id");
  const [password, setPassword] = useState("password123");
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
    <div className="min-h-screen grid lg:grid-cols-12 bg-slate-50">
      {/* Left Hero Panel */}
      <div className="lg:col-span-6 xl:col-span-7 bg-gradient-to-br from-[#091B38] via-[#0F2C59] to-[#163B73] text-white p-8 lg:p-14 flex flex-col justify-between relative overflow-hidden">
        {/* Subtle decorative circles */}
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-sky-400/10 blur-3xl" />

        <div className="relative z-10 flex items-center gap-4">
          <img
            src="/assets/logo-nunukan.png?v=2"
            alt="Lambang Kabupaten Nunukan"
            className="h-14 w-auto object-contain drop-shadow-md shrink-0"
          />
          <div>
            <div className="text-sm font-extrabold tracking-widest text-amber-400 uppercase">
              Pemerintah Kabupaten Nunukan
            </div>
            <div className="text-base font-semibold text-white/95">
              Dinas Pendidikan Kabupaten Nunukan
            </div>
          </div>
        </div>

        <div className="relative z-10 my-10 max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-amber-500/20 border border-amber-400/30 px-3.5 py-1 text-xs font-bold text-amber-300 mb-5">
            <Sparkles className="h-3.5 w-3.5" />
            SIPEN-NUNUKAN • Tata Naskah Dinas Digital
          </span>
          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
            Sistem Perizinan Satuan Pendidikan Kabupaten Nunukan
          </h1>
          <p className="mt-4 text-slate-300 text-sm lg:text-base leading-relaxed">
            Platform terpadu penyusunan, verifikasi berjenjang, dan penerbitan{" "}
            <strong className="text-white">SK Izin Pendirian</strong> serta{" "}
            <strong className="text-white">SK Izin Operasional</strong> untuk jenjang{" "}
            <strong className="text-amber-300">PAUD, TK, SD, dan SMP</strong> (Negeri &
            Swasta) di 21 Kecamatan se-Kabupaten Nunukan.
          </p>

          <div className="mt-8 grid sm:grid-cols-2 gap-3.5 text-sm">
            {[
              "16 Matriks Template Baku Tata Naskah Dinas",
              "Live Preview Kertas F4 & A4 + Export DOCX/PDF",
              "Penomoran SK Otomatis & Anti Nomor Ganda",
              "QR Code Verifikasi Keaslian SK Publik",
            ].map((feat) => (
              <div
                key={feat}
                className="flex items-start gap-2.5 rounded-xl bg-white/5 border border-white/10 p-3"
              >
                <CheckCircle2 className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                <span className="text-slate-200 text-xs leading-relaxed">{feat}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/10 text-xs text-slate-400">
          <span>© 2026 Dinas Pendidikan Kabupaten Nunukan, Kalimantan Utara</span>
          <Link
            href="/verifikasi"
            className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 font-semibold"
          >
            <ShieldCheck className="h-4 w-4" />
            Portal Cek Keaslian SK (Publik)
          </Link>
        </div>
      </div>

      {/* Right Login Panel */}
      <div className="lg:col-span-6 xl:col-span-5 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">Masuk ke SIPEN</h2>
            <p className="text-sm text-slate-500 mt-1">
              Gunakan akun pegawai Dinas Pendidikan atau pilih akun uji coba di bawah.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4"
          >
            {error && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Email Dinas
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@disdik.nunukankab.go.id"
                  className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2C59]/30 focus:border-[#0F2C59]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2C59]/30 focus:border-[#0F2C59]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#0F2C59] hover:bg-[#163B73] text-white font-bold text-sm py-2.5 shadow-sm transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Memverifikasi..." : "Masuk Sistem"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="rounded-2xl bg-gradient-to-r from-amber-50 to-blue-50 border border-amber-200 p-4 space-y-2.5">
            <div className="text-xs font-extrabold text-[#0F2C59]">
              Untuk Sekolah & Yayasan Pemohon
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/login-pemohon"
                className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs py-2.5 px-3 text-center transition shadow-xs"
              >
                Login / Daftar Pemohon
              </Link>
              <Link
                href="/permohonan/lacak"
                className="flex items-center justify-center gap-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-xs py-2.5 px-3 text-center transition"
              >
                Lacak Pengajuan
              </Link>
            </div>
            <div className="text-center pt-1">
              <Link
                href="/verifikasi"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2C59] hover:underline"
              >
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Cek Keaslian QR SK Izin →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
