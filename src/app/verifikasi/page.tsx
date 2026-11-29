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
    <div className="min-h-screen bg-gradient-to-b from-[#0F2C59] via-[#0F2C59]/95 to-slate-100 flex flex-col">
      <header className="max-w-4xl w-full mx-auto px-6 py-6 flex items-center justify-between text-white">
        <div className="flex items-center gap-3">
          <img src="/assets/logo-nunukan.png" alt="Logo" className="h-10 w-auto" />
          <div>
            <div className="text-xs font-bold text-amber-300 tracking-wider uppercase">
              Dinas Pendidikan Kabupaten Nunukan
            </div>
            <div className="text-sm font-extrabold">Portal Verifikasi Keaslian SK</div>
          </div>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/10 hover:bg-white/20 px-3.5 py-2 rounded-lg transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Portal Pegawai
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 pb-16">
        <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 p-8">
          <div className="h-14 w-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 mb-5">
            <QrCode className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Verifikasi Keaslian SK Perizinan Pendidikan
          </h1>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Masukkan <strong>Kode Verifikasi QR</strong> atau <strong>Nomor SK</strong>{" "}
            yang tertera pada dokumen SK Izin Pendirian / SK Izin Operasional Dinas
            Pendidikan Kabupaten Nunukan.
          </p>

          <form onSubmit={handleSearch} className="mt-6 space-y-3">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={kode}
                onChange={(e) => setKode(e.target.value)}
                placeholder="Contoh: NNK-2026-PAUD001A atau 400.3.2/001/..."
                className="w-full rounded-xl border border-slate-300 pl-11 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2C59]/30 focus:border-[#0F2C59]"
              />
            </div>
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#0F2C59] hover:bg-[#163B73] text-white font-bold text-sm py-3 shadow cursor-pointer transition"
            >
              <ShieldCheck className="h-4 w-4" />
              Periksa Keaslian SK
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100">
            <div className="text-xs font-semibold text-slate-500 mb-2">
              Contoh kode uji coba:
            </div>
            <div className="flex flex-wrap gap-2">
              {["NNK-2026-PAUD001A", "NNK-2026-TK002B", "NNK-2026-SD003C"].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => router.push(`/verifikasi/${sample}`)}
                  className="text-xs font-mono bg-slate-100 hover:bg-amber-50 hover:text-amber-800 border border-slate-200 px-2.5 py-1 rounded-lg cursor-pointer transition"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
