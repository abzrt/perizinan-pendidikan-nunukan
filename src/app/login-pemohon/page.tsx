"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Mail,
  Lock,
  User,
  Phone,
  ArrowRight,
  UserPlus,
  LogIn,
  ShieldCheck,
} from "lucide-react";

export default function LoginPemohonPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [previewVerifyUrl, setPreviewVerifyUrl] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setPreviewVerifyUrl("");
    setLoading(true);

    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register-pemohon";
      const payload =
        mode === "login"
          ? { email, password }
          : { name, email, phone, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Gagal memproses permintaan.");
        setLoading(false);
        return;
      }

      if (mode === "register") {
        setSuccessMsg(
          data.message ||
            "Pendaftaran berhasil. Silakan cek email Anda untuk verifikasi akun sebelum login."
        );
        if (data.previewVerifyUrl) {
          setPreviewVerifyUrl(data.previewVerifyUrl);
        }
        setLoading(false);
        return;
      }

      router.push("/permohonan");
      router.refresh();
    } catch {
      setError("Terjadi kesalahan jaringan.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#111315] flex flex-col justify-center items-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-5">
        {/* Header */}
        <div className="flex flex-col items-center text-center">
          <img
            src="/assets/logo-sipendik-icon.png?v=3"
            alt="Logo SI-PENDIK"
            className="h-24 w-auto object-contain mb-2"
          />
          <span className="inline-flex items-center rounded-full bg-[#C7F464] text-[#1A2E05] px-3 py-0.5 text-[11px] font-bold mb-1.5">
            SI-PENDIK • Dinas Pendidikan
          </span>
          <h1 className="text-xl font-extrabold text-[#111315]">
            Portal Akun Pemohon SK Pendidikan
          </h1>
          <p className="text-xs text-[#6B7280] mt-1">
            Masuk atau daftar akun pemohon baru untuk mengajukan &amp; melacak SK Izin
            Pendirian / Operasional.
          </p>
        </div>

        {/* Card */}
        <div className="sentinel-card overflow-hidden">
          {/* Tabs */}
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
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-bold text-rose-700">
                {error}
              </div>
            )}

            {successMsg && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-900 space-y-2">
                <div className="font-extrabold">Pendaftaran Berhasil — Verifikasi Email Diperlukan</div>
                <p className="leading-relaxed">{successMsg}</p>
                {previewVerifyUrl && (
                  <div className="pt-1">
                    <Link
                      href={previewVerifyUrl}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-3 py-2 text-xs transition"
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
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Lengkap Pemohon / Ketua Yayasan *
                  </label>
                  <div className="relative">
                    <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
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
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nomor HP / WhatsApp Aktif
                  </label>
                  <div className="relative">
                    <Phone className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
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
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Alamat Email *
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="pemohon@sekolah.sch.id"
                  className="w-full rounded-full border border-[#E2E5EC] bg-[#F8F9FB] focus:bg-white pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#111315]/15 focus:border-[#111315] transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Kata Sandi *
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full rounded-full border border-[#E2E5EC] bg-[#F8F9FB] focus:bg-white pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#111315]/15 focus:border-[#111315] transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-full bg-[#111315] hover:bg-[#272A30] text-white font-bold text-sm py-2.5 shadow-xs transition cursor-pointer disabled:opacity-60"
            >
              {loading
                ? "Memproses..."
                : mode === "login"
                ? "Masuk ke Portal Permohonan"
                : "Daftar & Masuk Sekarang"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="px-6 pb-5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <Link href="/login" className="font-bold text-[#111315] hover:underline">
              ← Login Pegawai Dinas
            </Link>
            <Link
              href="/verifikasi"
              className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Cek QR SK
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
