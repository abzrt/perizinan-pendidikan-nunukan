import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatTanggalID } from "@/lib/constants";
import { CheckCircle2, XCircle, AlertTriangle, ArrowLeft, ShieldCheck } from "lucide-react";

export default async function VerifikasiDetailPage({
  params,
}: {
  params: Promise<{ kode: string }>;
}) {
  const { kode } = await params;
  const query = decodeURIComponent(kode).trim();

  const doc = await prisma.skDocument.findFirst({
    where: {
      OR: [{ verificationCode: query }, { skNumber: query }],
    },
    include: {
      school: { include: { district: true, foundation: true } },
      signatory: true,
    },
  });

  const isValid = doc?.workflowStatus === "TERBIT";
  const isRevoked = doc?.workflowStatus === "DICABUT";

  return (
    <div className="min-h-screen bg-slate-100 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/verifikasi"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F2C59] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Cek Kode Lainnya
          </Link>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
            <ShieldCheck className="h-4 w-4 text-amber-600" />
            SIPEN-NUNUKAN
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
          {/* Top Banner */}
          <div
            className={`px-7 py-6 text-white flex items-center gap-4 ${
              !doc
                ? "bg-rose-700"
                : isValid
                ? "bg-emerald-700"
                : isRevoked
                ? "bg-red-800"
                : "bg-amber-600"
            }`}
          >
            <div className="h-12 w-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              {!doc || isRevoked ? (
                <XCircle className="h-7 w-7" />
              ) : isValid ? (
                <CheckCircle2 className="h-7 w-7" />
              ) : (
                <AlertTriangle className="h-7 w-7" />
              )}
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider opacity-90">
                Hasil Verifikasi Resmi Dinas Pendidikan Kab. Nunukan
              </div>
              <h1 className="text-xl font-extrabold mt-0.5">
                {!doc
                  ? "Dokumen Tidak Terdaftar"
                  : isValid
                  ? "SK ASLI & TERDAFTAR AKTIF"
                  : isRevoked
                  ? "SK TELAH DICABUT"
                  : `SK Masih Dalam Status: ${doc.workflowStatus}`}
              </h1>
            </div>
          </div>

          <div className="p-7">
            {!doc ? (
              <div className="text-center py-6 space-y-3">
                <p className="text-sm text-slate-600">
                  Kode verifikasi atau nomor SK{" "}
                  <span className="font-mono font-bold text-slate-900">{query}</span>{" "}
                  tidak ditemukan dalam basis data resmi Dinas Pendidikan Kabupaten
                  Nunukan.
                </p>
                <p className="text-xs text-slate-500">
                  Pastikan nomor surat atau hasil pindai QR Code sesuai dengan dokumen asli.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-4 bg-slate-50 rounded-2xl p-4 border border-slate-200">
                  <div>
                    <div className="text-[11px] font-semibold text-slate-500 uppercase">
                      Nomor SK
                    </div>
                    <div className="text-sm font-bold text-slate-900 mt-0.5">
                      {doc.skNumber}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-slate-500 uppercase">
                      Kode Verifikasi
                    </div>
                    <div className="text-sm font-mono font-bold text-[#0F2C59] mt-0.5">
                      {doc.verificationCode}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-slate-500 uppercase">
                      Jenis Izin
                    </div>
                    <div className="text-sm font-bold text-slate-900 mt-0.5">
                      {doc.jenisSk === "PENDIRIAN"
                        ? "SK Izin Pendirian"
                        : "SK Izin Operasional"}{" "}
                      ({doc.tipePermohonan})
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-slate-500 uppercase">
                      Masa Berlaku
                    </div>
                    <div className="text-sm font-bold text-slate-900 mt-0.5">
                      {doc.validUntil
                        ? `${formatTanggalID(doc.validFrom)} s.d. ${formatTanggalID(
                            doc.validUntil
                          )}`
                        : "Selama Memenuhi Ketentuan"}
                    </div>
                  </div>
                </div>

                <div>
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
                    Identitas Satuan Pendidikan
                  </h2>
                  <dl className="divide-y divide-slate-100 text-sm">
                    <div className="py-2.5 grid grid-cols-3 gap-2">
                      <dt className="text-slate-500">Nama Sekolah</dt>
                      <dd className="col-span-2 font-bold text-slate-900">
                        {doc.school.name}
                      </dd>
                    </div>
                    <div className="py-2.5 grid grid-cols-3 gap-2">
                      <dt className="text-slate-500">Jenjang / Status</dt>
                      <dd className="col-span-2 font-semibold text-slate-800">
                        {doc.school.jenjang} ({doc.school.subJenjang}) —{" "}
                        {doc.school.statusSekolah === "NEGERI" ? "Negeri" : "Swasta"}
                      </dd>
                    </div>
                    <div className="py-2.5 grid grid-cols-3 gap-2">
                      <dt className="text-slate-500">NPSN</dt>
                      <dd className="col-span-2 text-slate-800">
                        {doc.school.npsn || "Dalam Proses Penerbitan"}
                      </dd>
                    </div>
                    <div className="py-2.5 grid grid-cols-3 gap-2">
                      <dt className="text-slate-500">Penyelenggara</dt>
                      <dd className="col-span-2 text-slate-800">
                        {doc.school.statusSekolah === "SWASTA"
                          ? doc.school.foundation?.name || "-"
                          : "Pemerintah Kabupaten Nunukan"}
                      </dd>
                    </div>
                    <div className="py-2.5 grid grid-cols-3 gap-2">
                      <dt className="text-slate-500">Alamat & Kecamatan</dt>
                      <dd className="col-span-2 text-slate-800">
                        {doc.school.address}
                        {doc.school.village ? `, Desa/Kel. ${doc.school.village}` : ""},
                        Kec. {doc.school.district.name}, Kab. Nunukan
                      </dd>
                    </div>
                    <div className="py-2.5 grid grid-cols-3 gap-2">
                      <dt className="text-slate-500">Pejabat Penandatangan</dt>
                      <dd className="col-span-2 text-slate-800">
                        <div className="font-semibold">{doc.signatory.name}</div>
                        <div className="text-xs text-slate-500">
                          {doc.signatory.jabatan} • NIP. {doc.signatory.nip}
                        </div>
                      </dd>
                    </div>
                    <div className="py-2.5 grid grid-cols-3 gap-2">
                      <dt className="text-slate-500">Tanggal Ditetapkan</dt>
                      <dd className="col-span-2 text-slate-800">
                        {formatTanggalID(doc.issuedDate)}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
