"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, ArrowRight, ShieldCheck } from "lucide-react";

export default function LoginPegawaiPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, portal: "PEGAWAI" }),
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

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#111315] flex flex-col justify-center items-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-5">
        <div className="flex flex-col items-center text-center">
          <img
            src="/assets/logo-nunukan.png?v=2"
            alt="Lambang Kabupaten Nunukan"
            className="h-14 w-auto object-contain mb-3"
          />
          <span className="inline-flex items-center rounded-full bg-[#C7F464] text-[#1A2E05] px-3 py-0.5 text-[11px] font-bold mb-1.5">
            SI-PENDIK • Portal Pegawai
          </span>
          <h1 className="text-xl font-extrabold text-[#111315]">
            Login Pegawai / Admin Dinas
          </h1>
          <p className="text-xs text-[#6B7280] mt-1">
            Gunakan akun pegawai Dinas Pendidikan Kabupaten Nunukan.
          </p>
        </div>

        <div className="sentinel-card overflow-hidden">
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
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
              className="w-full flex items-center justify-center gap-2 rounded-full bg-[#111315] hover:bg-[#272A30] text-white font-bold text-sm py-2.5 shadow-xs transition cursor-pointer disabled:opacity-60"
            >
              {loading ? "Memverifikasi..." : "Masuk Sistem"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="px-6 pb-5 pt-3 border-t border-[#ECEEF2] flex items-center justify-between text-xs">
            <Link href="/login" className="font-bold text-[#111315] hover:underline">
              ← Login / Daftar Pemohon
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
