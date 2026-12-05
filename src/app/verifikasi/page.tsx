"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, Search, ArrowLeft, QrCode } from "lucide-react";

export default function VerifikasiIndexPage() {
  const router = useRouter();
  const [kode, setKode] = useState("");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!kode.trim()) return;
    router.push(`/verifikasi/${encodeURIComponent(kode.trim())}`);
  }

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#111315] flex flex-col">
      <header className="h-14 bg-white/95 backdrop-blur border-b border-[#E8EAEF] px-4 sm:px-6 flex items-center justify-between">
        <div className="max-w-6xl w-full mx-auto flex items-center justify-between">
          <Link href="/permohonan" className="flex items-center gap-2.5">
            <img src="/assets/logo-sipendik-icon.png?v=3" alt="Logo SI-PENDIK" className="h-10 w-auto object-contain" />
            <div className="leading-tight">
              <div className="text-xs font-extrabold text-[#111315]">SI-PENDIK</div>
              <div className="text-[10px] font-medium text-[#6B7280]">Verifikasi Keaslian SK</div>
            </div>
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold border border-[#E5E7EB] bg-white hover:bg-[#F4F5F7] text-[#111315] px-3.5 py-1.5 rounded-full transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Portal Pegawai
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12">
        <div className="w-full max-w-xl sentinel-card p-6 sm:p-8">
          <div className="h-12 w-12 rounded-2xl bg-[#FEF08A] flex items-center justify-center text-[#422006] mb-5">
            <QrCode className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#111315]">
            Verifikasi Keaslian SK Perizinan Pendidikan
          </h1>
          <p className="text-sm text-[#6B7280] mt-2 leading-relaxed">
            Masukkan <strong className="text-[#111315]">Kode Verifikasi QR</strong> atau <strong className="text-[#111315]">Nomor SK</strong>{" "}
            yang tertera pada dokumen SK Izin Pendirian / SK Izin Operasional Dinas
            Pendidikan Kabupaten Nunukan.
          </p>

          <form onSubmit={handleSearch} className="mt-6 space-y-3">
            <div className="relative">
              <Search className="h-4 w-4 text-[#8A909E] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={kode}
                onChange={(e) => setKode(e.target.value)}
                placeholder="Contoh: NNK-2026-PAUD001A atau 400.3.2/001/..."
                className="w-full rounded-full border border-[#E2E5EC] bg-[#F8F9FB] focus:bg-white pl-11 pr-4 py-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#111315]/15 focus:border-[#111315]"
              />
            </div>
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 rounded-full bg-[#111315] hover:bg-[#272A30] text-white font-bold text-sm py-3 shadow-xs cursor-pointer transition"
            >
              <ShieldCheck className="h-4 w-4 text-[#C7F464]" />
              Periksa Keaslian SK
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
