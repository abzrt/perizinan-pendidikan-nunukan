"use client";

import { WORKFLOW_STATUS_META } from "@/lib/constants";

export function WorkflowBadge({ status }: { status: string }) {
  const meta = WORKFLOW_STATUS_META[status] || WORKFLOW_STATUS_META.DRAFT;
  const sentinelStyles: Record<string, string> = {
    TERBIT: "bg-[#C7F464] text-[#1A2E05] border-[#B4E84A]",
    PERSETUJUAN: "bg-[#818CF8] text-white border-[#6366F1]",
    VERIFIKASI: "bg-[#BAE6FD] text-[#0C4A6E] border-[#7DD3FC]",
    REVISI: "bg-[#FEF08A] text-[#422006] border-[#FDE047]",
    DRAFT: "bg-[#F1F3F5] text-[#4B5563] border-[#E5E7EB]",
    KEDALUWARSA: "bg-[#FED7AA] text-[#7C2D12] border-[#FDBA74]",
    DICABUT: "bg-[#FECACA] text-[#7F1D1D] border-[#FCA5A5]",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-tight ${
        sentinelStyles[status] || `${meta.bg} ${meta.color} ${meta.border}`
      }`}
    >
      {meta.label}
    </span>
  );
}

export function JenjangBadge({ jenjang }: { jenjang: string }) {
  const styles: Record<string, string> = {
    PAUD: "bg-[#FEF08A] text-[#422006] border-[#FDE047]",
    TK: "bg-[#C7F464] text-[#1A2E05] border-[#B4E84A]",
    SD: "bg-[#BAE6FD] text-[#0C4A6E] border-[#7DD3FC]",
    SMP: "bg-[#818CF8] text-white border-[#6366F1]",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wide font-mono ${
        styles[jenjang] || "bg-[#F1F3F5] text-[#374151] border-[#E5E7EB]"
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
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
        isNegeri
          ? "bg-[#111315] text-white border-[#111315]"
          : "bg-[#F3F4F6] text-[#374151] border-[#E5E7EB]"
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
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
        isPendirian
          ? "bg-[#E0F2FE] text-[#075985] border-[#BAE6FD]"
          : "bg-[#EEF2FF] text-[#3730A3] border-[#C7D2FE]"
      }`}
    >
      {isPendirian ? "Izin Pendirian" : "Izin Operasional"}
    </span>
  );
}
