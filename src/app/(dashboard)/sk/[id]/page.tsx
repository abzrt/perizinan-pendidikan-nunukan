"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Printer,
  Download,
  Edit3,
  CheckCircle2,
  Send,
  RotateCcw,
  ShieldCheck,
  RefreshCw,
  Trash2,
  Clock,
  AlertCircle,
} from "lucide-react";
import { DiktumItem, formatTanggalID, safeJsonParse } from "@/lib/constants";
import { SkPaperPreview, SkPaperData } from "@/components/SkPaperPreview";
import {
  JenjangBadge,
  JenisSkBadge,
  StatusSekolahBadge,
  WorkflowBadge,
} from "@/components/StatusBadge";

interface DetailResponse {
  document: {
    id: string;
    skNumber: string;
    verificationCode: string;
    jenisSk: string;
    tipePermohonan: string;
    tentang: string;
    issuedDate: string;
    validFrom: string;
    validUntil: string | null;
    paperSize: string;
    workflowStatus: string;
    revisionNotes: string;
    menimbangJson: string;
    mengingatJson: string;
    memperhatikanJson: string;
    diktumJson: string;
    tembusanJson: string;
    school: {
      name: string;
      npsn: string;
      jenjang: string;
      subJenjang: string;
      statusSekolah: string;
      address: string;
      village: string;
      principalName: string;
      district: { name: string };
      foundation: {
        name: string;
        aktaNotarisNo: string;
        skKemenkumhamNo: string;
      } | null;
    };
    signatory: {
      name: string;
      nip: string;
      pangkatGolongan: string;
      jabatan: string;
    };
    auditLogs: {
      id: string;
      actorName: string;
      action: string;
      notes: string;
      createdAt: string;
    }[];
  };
  setting: {
    kopLine1: string;
    kopLine2: string;
    kopAddress: string;
    kopContact: string;
    logoUrl: string;
    cityName: string;
  };
}

export default function SkDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [data, setData] = useState<DetailResponse | null>(null);
  const [userRole, setUserRole] = useState<string>("OPERATOR");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [revisionNote, setRevisionNote] = useState("");
  const [showRevisionBox, setShowRevisionBox] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; msg: string } | null>(
    null
  );

  async function load() {
    const [resDoc, resMe] = await Promise.all([
      fetch(`/api/sk/${id}`),
      fetch("/api/auth/me"),
    ]);
    if (resDoc.ok) {
      setData(await resDoc.json());
    }
    if (resMe.ok) {
      const me = await resMe.json();
      setUserRole(me.user?.role || "OPERATOR");
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function runWorkflow(action: string, notes = "") {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/sk/${id}/workflow`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, notes }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", msg: json.error || "Gagal memproses workflow." });
      } else {
        setFeedback({ type: "ok", msg: "Status dokumen SK berhasil diperbarui." });
        setShowRevisionBox(false);
        setRevisionNote("");
        await load();
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Yakin ingin menghapus dokumen SK ini secara permanen?")) return;
    setBusy(true);
    const res = await fetch(`/api/sk/${id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/sk");
    } else {
      setBusy(false);
    }
  }

  if (loading) {
    return <div className="p-8 text-sm text-slate-500">Memuat dokumen SK...</div>;
  }

  if (!data?.document) {
    return (
      <div className="p-8">
        <div className="text-sm font-bold text-rose-600">Dokumen SK tidak ditemukan.</div>
        <Link href="/sk" className="text-xs text-[#0F2C59] underline mt-2 inline-block">
          Kembali ke Arsip SK
        </Link>
      </div>
    );
  }

  const doc = data.document;
  const canVerify = ["SUPER_ADMIN", "VERIFIKATOR"].includes(userRole);
  const canApprove = ["SUPER_ADMIN", "PIMPINAN"].includes(userRole);

  const paperData: SkPaperData = {
    setting: data.setting,
    skNumber: doc.skNumber,
    tentang: doc.tentang,
    jenisSk: doc.jenisSk,
    issuedDate: doc.issuedDate,
    validFrom: doc.validFrom,
    validUntil: doc.validUntil,
    paperSize: doc.paperSize,
    verificationCode: doc.verificationCode,
    workflowStatus: doc.workflowStatus,
    school: {
      name: doc.school.name,
      npsn: doc.school.npsn,
      jenjang: doc.school.jenjang,
      subJenjang: doc.school.subJenjang,
      statusSekolah: doc.school.statusSekolah,
      address: doc.school.address,
      village: doc.school.village,
      districtName: doc.school.district.name,
      principalName: doc.school.principalName,
      foundationName: doc.school.foundation?.name,
      aktaNotarisNo: doc.school.foundation?.aktaNotarisNo,
      skKemenkumhamNo: doc.school.foundation?.skKemenkumhamNo,
    },
    signatory: doc.signatory,
    menimbang: safeJsonParse<string[]>(doc.menimbangJson, []),
    mengingat: safeJsonParse<string[]>(doc.mengingatJson, []),
    memperhatikan: safeJsonParse<string[]>(doc.memperhatikanJson, []),
    diktum: safeJsonParse<DiktumItem[]>(doc.diktumJson, []),
    tembusan: safeJsonParse<string[]>(doc.tembusanJson, []),
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Action Bar (hidden when printing) */}
      <div className="no-print flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Link
              href="/sk"
              className="text-xs font-bold text-slate-500 hover:text-[#0F2C59] inline-flex items-center gap-1"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Arsip SK
            </Link>
            <span className="text-slate-300">/</span>
            <WorkflowBadge status={doc.workflowStatus} />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900">
            {doc.school.name}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <JenisSkBadge jenis={doc.jenisSk} />
            <JenjangBadge jenjang={doc.school.jenjang} />
            <StatusSekolahBadge status={doc.school.statusSekolah} />
            <span className="font-mono font-semibold text-slate-800">
              No: {doc.skNumber}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F2C59] hover:bg-[#163B73] text-white text-xs font-bold px-3.5 py-2.5 shadow cursor-pointer transition"
          >
            <Printer className="h-4 w-4 text-amber-400" />
            Cetak / Simpan PDF ({doc.paperSize})
          </button>

          <a
            href={`/api/sk/${doc.id}/docx`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-900 text-xs font-bold px-3.5 py-2.5 transition"
          >
            <Download className="h-4 w-4" />
            Export Word (.docx)
          </a>

          <Link
            href={`/verifikasi/${doc.verificationCode}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-bold px-3.5 py-2.5 transition"
          >
            <ShieldCheck className="h-4 w-4" />
            Tes Halaman QR
          </Link>

          {doc.workflowStatus !== "TERBIT" && (
            <Link
              href={`/sk/buat?editId=${doc.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold px-3.5 py-2.5 transition"
            >
              <Edit3 className="h-4 w-4" />
              Edit Redaksi
            </Link>
          )}

          {doc.jenisSk === "OPERASIONAL" && doc.workflowStatus === "TERBIT" && (
            <Link
              href={`/sk/buat?renewFrom=${doc.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold px-3.5 py-2.5 transition"
            >
              <RefreshCw className="h-4 w-4" />
              Perpanjang SK
            </Link>
          )}
        </div>
      </div>

      {/* Feedback & Revision Alert */}
      {feedback && (
        <div
          className={`no-print rounded-xl border px-4 py-3 text-xs font-semibold ${
            feedback.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {feedback.msg}
        </div>
      )}

      {doc.workflowStatus === "REVISI" && doc.revisionNotes && (
        <div className="no-print rounded-xl border border-rose-300 bg-rose-50 p-4 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <div className="text-xs font-extrabold text-rose-800 uppercase">
              Catatan Revisi
            </div>
            <p className="text-sm text-rose-900 mt-0.5">{doc.revisionNotes}</p>
          </div>
        </div>
      )}

      {/* Main Content Grid: Paper Preview + Workflow Sidebar */}
      <div className="grid xl:grid-cols-12 gap-6 items-start">
        {/* Official Paper */}
        <div className="xl:col-span-8 bg-slate-200/70 rounded-2xl p-4 sm:p-6 overflow-x-auto print-only-container">
          <SkPaperPreview data={paperData} />
        </div>

        {/* Workflow & Audit Log Panel */}
        <div className="no-print xl:col-span-4 space-y-5">
          {/* Workflow Controls */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3.5">
            <h2 className="text-sm font-extrabold text-slate-900">
              Alur Persetujuan (Workflow SK)
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              Status saat ini: <strong>{doc.workflowStatus}</strong>. Peran Anda:{" "}
              <strong>{userRole}</strong>.
            </p>

            <div className="space-y-2 pt-1">
              {(doc.workflowStatus === "DRAFT" || doc.workflowStatus === "REVISI") && (
                <button
                  disabled={busy}
                  onClick={() => runWorkflow("SUBMIT_VERIFY")}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold py-2.5 cursor-pointer transition disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  Ajukan ke Verifikator Bidang
                </button>
              )}

              {doc.workflowStatus === "VERIFIKASI" && canVerify && (
                <button
                  disabled={busy}
                  onClick={() => runWorkflow("VERIFY_APPROVE")}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2.5 cursor-pointer transition disabled:opacity-60"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Lolos Verifikasi → Ajukan ke Pimpinan
                </button>
              )}

              {["DRAFT", "VERIFIKASI", "PERSETUJUAN"].includes(doc.workflowStatus) &&
                canApprove && (
                  <button
                    disabled={busy}
                    onClick={() => runWorkflow("APPROVE_ISSUE")}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 cursor-pointer transition disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Setujui & Terbitkan SK Resmi
                  </button>
                )}

              {["VERIFIKASI", "PERSETUJUAN"].includes(doc.workflowStatus) &&
                (canVerify || canApprove) && (
                  <>
                    <button
                      type="button"
                      onClick={() => setShowRevisionBox(!showRevisionBox)}
                      className="w-full flex items-center justify-center gap-2 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-bold py-2.5 cursor-pointer transition"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Kembalikan untuk Revisi
                    </button>

                    {showRevisionBox && (
                      <div className="space-y-2 pt-1">
                        <textarea
                          rows={3}
                          value={revisionNote}
                          onChange={(e) => setRevisionNote(e.target.value)}
                          placeholder="Tuliskan catatan bagian yang perlu diperbaiki..."
                          className="w-full rounded-xl border border-rose-300 p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-rose-200"
                        />
                        <button
                          disabled={busy}
                          onClick={() => runWorkflow("REQUEST_REVISION", revisionNote)}
                          className="w-full rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold py-2 cursor-pointer"
                        >
                          Kirim Catatan Revisi
                        </button>
                      </div>
                    )}
                  </>
                )}

              {doc.workflowStatus === "TERBIT" && canApprove && (
                <button
                  disabled={busy}
                  onClick={() => {
                    if (confirm("Yakin ingin mencabut SK ini?")) {
                      runWorkflow("REVOKE", "SK dicabut oleh pimpinan");
                    }
                  }}
                  className="w-full flex items-center justify-center gap-2 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 text-xs font-bold py-2 cursor-pointer transition"
                >
                  Cabut SK Resmi
                </button>
              )}

              {doc.workflowStatus !== "TERBIT" && (
                <button
                  disabled={busy}
                  onClick={handleDelete}
                  className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-200 text-slate-500 hover:text-rose-700 hover:border-rose-200 text-xs font-semibold py-2 cursor-pointer transition"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus Draft SK
                </button>
              )}
            </div>
          </div>

          {/* Audit Trail */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="h-4 w-4 text-[#0F2C59]" />
              <h2 className="text-sm font-extrabold text-slate-900">
                Riwayat Aktivitas (Audit Trail)
              </h2>
            </div>
            <div className="space-y-3">
              {doc.auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="relative pl-4 border-l-2 border-slate-200 pb-1"
                >
                  <div className="h-2.5 w-2.5 rounded-full bg-[#0F2C59] absolute -left-[6px] top-1" />
                  <div className="text-xs font-bold text-slate-800">{log.actorName}</div>
                  <div className="text-xs text-slate-600 mt-0.5">{log.notes}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {formatTanggalID(log.createdAt)} • {log.action}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
