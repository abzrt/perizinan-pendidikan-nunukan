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
    <div className="min-h-screen bg-gradient-to-b from-[#0F2C59] via-[#0F2C59]/95 to-slate-100 flex flex-col">
      <header className="max-w-4xl w-full mx-auto px-6 py-6 flex items-center justify-between text-white">
        <div className="flex items-center gap-3">
          <img src="/assets/logo-nunukan.png" alt="Logo" className="h-10 w-auto" />
          <div>
            <div className="text-xs font-bold text-amber-300 tracking-wider uppercase">
              Dinas Pendidikan Kabupaten Nunukan
            </div>
            <div className="text-sm font-extrabold">Pelacakan Permohonan SK Online</div>
          </div>
        </div>
        <Link
          href="/permohonan"
          className="inline-flex items-center gap-1.5 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 px-3.5 py-2 rounded-lg transition"
        >
          <FilePlus2 className="h-3.5 w-3.5" />
          Ajukan SK Baru
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 pb-16">
        <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 p-8">
          <div className="h-14 w-14 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-[#0F2C59] mb-5">
            <ClipboardCheck className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Lacak Status Pengajuan SK Anda
          </h1>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Masukkan <strong>Kode Registrasi Permohonan</strong> yang Anda terima saat
            mengajukan permohonan SK Izin Pendirian atau SK Izin Operasional.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-3">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={kode}
                onChange={(e) => setKode(e.target.value)}
                placeholder="Contoh: REG-NNK-2026-84102A"
                className="w-full rounded-xl border border-slate-300 pl-11 pr-4 py-3 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-[#0F2C59]/30 focus:border-[#0F2C59]"
              />
            </div>
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#0F2C59] hover:bg-[#163B73] text-white font-bold text-sm py-3 shadow cursor-pointer transition"
            >
              <Search className="h-4 w-4 text-amber-400" />
              Cek Status Permohonan
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100">
            <div className="text-xs font-semibold text-slate-500 mb-2">
              Contoh tiket permohonan uji coba:
            </div>
            <div className="flex flex-wrap gap-2">
              {["REG-NNK-2026-84102A", "REG-NNK-2026-73915B"].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => router.push(`/permohonan/lacak/${sample}`)}
                  className="text-xs font-mono bg-slate-100 hover:bg-amber-50 hover:text-amber-800 border border-slate-200 px-2.5 py-1.5 rounded-lg cursor-pointer transition"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 text-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#0F2C59]"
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
