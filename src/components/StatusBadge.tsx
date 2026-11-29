"use client";

import { WORKFLOW_STATUS_META } from "@/lib/constants";

export function WorkflowBadge({ status }: { status: string }) {
  const meta = WORKFLOW_STATUS_META[status] || WORKFLOW_STATUS_META.DRAFT;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.bg} ${meta.color} ${meta.border}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}

export function JenjangBadge({ jenjang }: { jenjang: string }) {
  const styles: Record<string, string> = {
    PAUD: "bg-pink-50 text-pink-700 border-pink-200",
    TK: "bg-purple-50 text-purple-700 border-purple-200",
    SD: "bg-sky-50 text-sky-700 border-sky-200",
    SMP: "bg-indigo-50 text-indigo-700 border-indigo-200",
  };
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-bold tracking-wide ${
        styles[jenjang] || "bg-slate-100 text-slate-700 border-slate-200"
      }`}
    >
      {jenjang}
    </span>
  );
}

export function StatusSekolahBadge({ status }: { status: string }) {
  const isNegeri = status === "NEGERI";
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${
        isNegeri
          ? "bg-blue-50 text-blue-800 border-blue-200"
          : "bg-amber-50 text-amber-800 border-amber-200"
      }`}
    >
      {isNegeri ? "Negeri" : "Swasta"}
    </span>
  );
}

export function JenisSkBadge({ jenis }: { jenis: string }) {
  const isPendirian = jenis === "PENDIRIAN";
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${
        isPendirian
          ? "bg-teal-50 text-teal-800 border-teal-200"
          : "bg-slate-100 text-slate-800 border-slate-300"
      }`}
    >
      {isPendirian ? "Izin Pendirian" : "Izin Operasional"}
    </span>
  );
}
