"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, ArrowLeft, FilePlus2, ClipboardCheck } from "lucide-react";

export default function LacakPermohonanIndexPage() {
  const router = useRouter();
  const [kode, setKode] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!kode.trim()) return;
    router.push(`/permohonan/lacak/${encodeURIComponent(kode.trim().toUpperCase())}`);
  }

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#111315] flex flex-col">
      <header className="h-14 bg-white/95 backdrop-blur border-b border-[#E8EAEF] px-4 sm:px-6 flex items-center justify-between">
        <div className="max-w-6xl w-full mx-auto flex items-center justify-between">
          <Link href="/permohonan" className="flex items-center gap-2.5">
            <img src="/assets/logo-sipendik-icon.png?v=3" alt="Logo SI-PENDIK" className="h-10 w-auto object-contain" />
            <div className="leading-tight">
              <div className="text-xs font-extrabold text-[#111315]">SI-PENDIK</div>
              <div className="text-[10px] font-medium text-[#6B7280]">Pelacakan Permohonan SK</div>
            </div>
          </Link>
          <Link
            href="/permohonan"
            className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#111315] hover:bg-[#272A30] text-white px-4 py-1.5 rounded-full transition"
          >
            <FilePlus2 className="h-3.5 w-3.5 text-[#C7F464]" />
            Ajukan SK Baru
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12">
        <div className="w-full max-w-xl sentinel-card p-6 sm:p-8">
          <div className="h-12 w-12 rounded-2xl bg-[#C7F464] flex items-center justify-center text-[#1A2E05] mb-5">
            <ClipboardCheck className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#111315]">
            Lacak Status Pengajuan SK Anda
          </h1>
          <p className="text-sm text-[#6B7280] mt-2 leading-relaxed">
            Masukkan <strong className="text-[#111315]">Kode Registrasi Permohonan</strong> yang Anda terima saat
            mengajukan permohonan SK Izin Pendirian atau SK Izin Operasional.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-3">
            <div className="relative">
              <Search className="h-4 w-4 text-[#8A909E] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={kode}
                onChange={(e) => setKode(e.target.value)}
                placeholder="Contoh: REG-NNK-2026-84102A"
                className="w-full rounded-full border border-[#E2E5EC] bg-[#F8F9FB] focus:bg-white pl-11 pr-4 py-3 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-[#111315]/15 focus:border-[#111315]"
              />
            </div>
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 rounded-full bg-[#111315] hover:bg-[#272A30] text-white font-bold text-sm py-3 shadow-xs cursor-pointer transition"
            >
              <Search className="h-4 w-4 text-[#C7F464]" />
              Cek Status Permohonan
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#ECEEF2] text-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B7280] hover:text-[#111315]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Portal Pegawai
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
