export const JENIS_SK_OPTIONS = [
  { value: "PENDIRIAN", label: "SK Izin Pendirian", short: "Izin Pendirian" },
  { value: "OPERASIONAL", label: "SK Izin Operasional", short: "Izin Operasional" },
] as const;

export const TIPE_PERMOHONAN_OPTIONS = [
  { value: "BARU", label: "Permohonan Baru" },
  { value: "PERPANJANGAN", label: "Perpanjangan Izin" },
  { value: "PERUBAHAN", label: "Perubahan Data / Nama" },
] as const;

export const JENJANG_OPTIONS = [
  { value: "PAUD", label: "PAUD (KB / TPA / SPS)", full: "Anak Usia Dini (PAUD)", bidang: "PAUD", kode: "400.3.2" },
  { value: "TK", label: "TK (Taman Kanak-Kanak)", full: "Taman Kanak-Kanak (TK)", bidang: "PAUD", kode: "400.3.2" },
  { value: "SD", label: "SD (Sekolah Dasar)", full: "Sekolah Dasar (SD)", bidang: "SD", kode: "400.3.5" },
  { value: "SMP", label: "SMP (Sekolah Menengah Pertama)", full: "Sekolah Menengah Pertama (SMP)", bidang: "SMP", kode: "400.3.5" },
] as const;

export const APPLICATION_STATUS_META: Record<
  string,
  { label: string; description: string; color: string; bg: string; border: string; dot: string }
> = {
  DIAJUKAN: {
    label: "Baru Diajukan",
    description: "Permohonan telah diterima sistem dan menunggu pemeriksaan berkas oleh operator Dinas Pendidikan.",
    color: "text-sky-800",
    bg: "bg-sky-50",
    border: "border-sky-200",
    dot: "bg-sky-500",
  },
  DIPERIKSA: {
    label: "Sedang Diverifikasi",
    description: "Berkas persyaratan dan jadwal visitasi lapangan sedang diperiksa oleh Tim Teknis Bidang.",
    color: "text-amber-800",
    bg: "bg-amber-50",
    border: "border-amber-200",
    dot: "bg-amber-500",
  },
  PERBAIKAN: {
    label: "Perlu Perbaikan Berkas",
    description: "Terdapat berkas atau data yang perlu dilengkapi sesuai catatan petugas Dinas Pendidikan.",
    color: "text-rose-800",
    bg: "bg-rose-50",
    border: "border-rose-200",
    dot: "bg-rose-500",
  },
  PROSES_SK: {
    label: "Penyusunan SK",
    description: "Permohonan dinyatakan layak. Draft SK sedang disusun dan diajukan persetujuan Kepala Dinas.",
    color: "text-indigo-800",
    bg: "bg-indigo-50",
    border: "border-indigo-200",
    dot: "bg-indigo-500",
  },
  SELESAI: {
    label: "SK Resmi Terbit",
    description: "SK Izin telah ditandatangani dan diterbitkan resmi oleh Dinas Pendidikan Kabupaten Nunukan.",
    color: "text-emerald-800",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    dot: "bg-emerald-500",
  },
  DITOLAK: {
    label: "Ditolak",
    description: "Permohonan tidak dapat diproses karena belum memenuhi ketentuan perizinan.",
    color: "text-red-900",
    bg: "bg-red-100",
    border: "border-red-300",
    dot: "bg-red-700",
  },
};

export const APPLICATION_DOC_TYPES = [
  {
    key: "SURAT_PERMOHONAN_PENDIRIAN",
    label: "Surat Permohonan Pendirian",
    desc: "Surat permohonan pendirian satuan pendidikan ditujukan kepada Kepala Dinas Pendidikan Kab. Nunukan (PDF/JPG)",
    requiredFor: "ALL",
  },
  {
    key: "DATA_UMUM_CALON",
    label: "Data Umum Calon",
    desc: "Dokumen data umum calon satuan pendidikan, peserta didik, dan pendidik (PDF/JPG)",
    requiredFor: "ALL",
  },
  {
    key: "SURAT_KEPEMILIKAN_TANAH",
    label: "Surat Kepemilikan Tanah",
    desc: "Bukti kepemilikan lahan / sertifikat / surat Hibah atau Pinjam Pakai (PDF/JPG)",
    requiredFor: "ALL",
  },
  {
    key: "STRUKTUR_ORGANISASI",
    label: "Struktur Bagan Organisasi",
    desc: "Bagan struktur organisasi pengelola satuan pendidikan (PDF/JPG)",
    requiredFor: "ALL",
  },
  {
    key: "DOKUMEN_RIPS",
    label: "Dokumen Rencana Induk Pengembangan Sekolah (RIPS)",
    desc: "Dokumen RIPS jangka menengah/panjang satuan pendidikan (PDF)",
    requiredFor: "ALL",
  },
  {
    key: "TAHUN_PENDIRIAN",
    label: "Tahun Pendirian Satuan Pendidikan",
    desc: "Dokumen keterangan / penetapan tahun pendirian satuan pendidikan (PDF/JPG)",
    requiredFor: "ALL",
  },
  {
    key: "BERITA_ACARA_PENDIRIAN",
    label: "Berita Acara Pendirian",
    desc: "Berita acara musyawarah / pendirian satuan pendidikan (PDF/JPG)",
    requiredFor: "ALL",
  },
  {
    key: "REKOMENDASI_CAMAT",
    label: "Surat Rekomendasi dari Camat",
    desc: "Surat rekomendasi pendirian / operasional dari Camat setempat (PDF/JPG)",
    requiredFor: "ALL",
  },
  {
    key: "REKOMENDASI_KADES",
    label: "Surat Rekomendasi dari Kepala Desa / Lurah",
    desc: "Surat rekomendasi / keterangan domisili dari Kepala Desa atau Lurah setempat (PDF/JPG)",
    requiredFor: "ALL",
  },
  {
    key: "REKOMENDASI_UPT_PPDM",
    label: "Surat Rekomendasi dari UPT PPDM Disdik",
    desc: "Surat rekomendasi teknis dari UPT PPDM Dinas Pendidikan Kabupaten Nunukan (PDF/JPG)",
    requiredFor: "ALL",
  },
  {
    key: "NIB",
    label: "Nomor Induk Berusaha (NIB)",
    desc: "Salinan dokumen Nomor Induk Berusaha (NIB) dari OSS (PDF/JPG)",
    requiredFor: "SWASTA",
  },
  {
    key: "PROPOSAL",
    label: "Proposal & Studi Kelayakan",
    desc: "Profil satuan pendidikan, kurikulum, data peserta didik & pendidik (PDF)",
    requiredFor: "ALL",
  },
  {
    key: "AKTA_YAYASAN",
    label: "Akta Notaris Pendirian Yayasan",
    desc: "Salinan Akta Notaris Pendirian Yayasan / Badan Penyelenggara (PDF/JPG)",
    requiredFor: "ALL",
  },
  {
    key: "SK_KEMENKUMHAM",
    label: "SK Pengesahan Kemenkumham RI",
    desc: "Pengesahan badan hukum yayasan dari Kemenkumham (PDF/JPG)",
    requiredFor: "ALL",
  },
  {
    key: "SARPRAS_DENAH",
    label: "Denah Lokasi, Foto Gedung & Bukti Lahan",
    desc: "Foto ruang belajar, papan nama sekolah, & status kepemilikan/sewa (PDF/JPG)",
    requiredFor: "ALL",
  },
  {
    key: "SK_LAMA",
    label: "Salinan SK Pendirian / SK Operasional Lama",
    desc: "Khusus untuk permohonan perpanjangan atau perubahan izin (PDF/JPG)",
    requiredFor: "PERPANJANGAN",
  },
] as const;

export const SUB_JENJANG_BY_JENJANG: Record<string, { value: string; label: string }[]> = {
  PAUD: [
    { value: "KB", label: "Kelompok Bermain (KB)" },
    { value: "TPA", label: "Taman Penitipan Anak (TPA)" },
    { value: "SPS", label: "Satuan PAUD Sejenis (SPS)" },
  ],
  TK: [{ value: "TK", label: "Taman Kanak-Kanak (TK)" }],
  SD: [{ value: "SD", label: "Sekolah Dasar (SD)" }],
  SMP: [{ value: "SMP", label: "Sekolah Menengah Pertama (SMP)" }],
};

export const STATUS_SEKOLAH_OPTIONS = [
  { value: "NEGERI", label: "Negeri" },
  { value: "SWASTA", label: "Swasta" },
] as const;

export const WORKFLOW_STATUS_META: Record<
  string,
  { label: string; color: string; bg: string; border: string; dot: string }
> = {
  DRAFT: {
    label: "Draft",
    color: "text-slate-700",
    bg: "bg-slate-100",
    border: "border-slate-200",
    dot: "bg-slate-500",
  },
  VERIFIKASI: {
    label: "Menunggu Verifikasi",
    color: "text-amber-800",
    bg: "bg-amber-50",
    border: "border-amber-200",
    dot: "bg-amber-500",
  },
  REVISI: {
    label: "Perlu Revisi",
    color: "text-rose-800",
    bg: "bg-rose-50",
    border: "border-rose-200",
    dot: "bg-rose-500",
  },
  PERSETUJUAN: {
    label: "Menunggu Persetujuan",
    color: "text-indigo-800",
    bg: "bg-indigo-50",
    border: "border-indigo-200",
    dot: "bg-indigo-500",
  },
  TERBIT: {
    label: "Terbit / Aktif",
    color: "text-emerald-800",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    dot: "bg-emerald-500",
  },
  KEDALUWARSA: {
    label: "Kedaluwarsa",
    color: "text-orange-800",
    bg: "bg-orange-50",
    border: "border-orange-200",
    dot: "bg-orange-500",
  },
  DICABUT: {
    label: "Dicabut",
    color: "text-red-900",
    bg: "bg-red-100",
    border: "border-red-300",
    dot: "bg-red-700",
  },
};

export const ROLE_META: Record<string, { label: string; description: string }> = {
  SUPER_ADMIN: {
    label: "Super Admin",
    description: "Akses penuh seluruh fitur, pengaturan kop, template, dan persetujuan",
  },
  OPERATOR: {
    label: "Operator Bidang",
    description: "Menginput sekolah, menyusun draft SK, dan mengajukan verifikasi",
  },
  VERIFIKATOR: {
    label: "Verifikator (Kasi / Kabid)",
    description: "Memeriksa draft SK, meminta revisi, atau meneruskan ke Pimpinan",
  },
  PIMPINAN: {
    label: "Pimpinan (Kepala Dinas)",
    description: "Memberikan persetujuan final & menerbitkan SK resmi",
  },
};

export const KECAMATAN_NUNUKAN = [
  { code: "65.03.01", name: "Sebatik" },
  { code: "65.03.02", name: "Nunukan" },
  { code: "65.03.03", name: "Sembakung" },
  { code: "65.03.04", name: "Lumbis" },
  { code: "65.03.05", name: "Krayan" },
  { code: "65.03.06", name: "Sebuku" },
  { code: "65.03.07", name: "Krayan Selatan" },
  { code: "65.03.08", name: "Sebatik Barat" },
  { code: "65.03.09", name: "Nunukan Selatan" },
  { code: "65.03.10", name: "Sebatik Timur" },
  { code: "65.03.11", name: "Sebatik Utara" },
  { code: "65.03.12", name: "Sebatik Tengah" },
  { code: "65.03.13", name: "Sei Menggaris" },
  { code: "65.03.14", name: "Tulin Onsoi" },
  { code: "65.03.15", name: "Lumbis Ogong" },
  { code: "65.03.16", name: "Sembakung Atulai" },
  { code: "65.03.17", name: "Krayan Tengah" },
  { code: "65.03.18", name: "Krayan Timur" },
  { code: "65.03.19", name: "Krayan Barat" },
  { code: "65.03.20", name: "Lumbis Pansiangan" },
  { code: "65.03.21", name: "Lumbis Hulu" },
] as const;

const BULAN_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const ROMAWI = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

export function formatTanggalID(dateInput: Date | string | null | undefined): string {
  if (!dateInput) return "-";
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return String(dateInput);
  return `${d.getDate()} ${BULAN_ID[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatInputDate(dateInput: Date | string | null | undefined): string {
  if (!dateInput) return "";
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function getMonthRoman(dateInput: Date | string): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return "I";
  return ROMAWI[d.getMonth()] || "I";
}

export function daysUntil(dateInput: Date | string | null | undefined): number | null {
  if (!dateInput) return null;
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(d);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export interface DiktumItem {
  label: string;
  text: string;
}

export function safeJsonParse<T>(json: string | null | undefined, fallback: T): T {
  if (!json) return fallback;
  try {
    return JSON.parse(json) as T;
  } catch {
    return fallback;
  }
}
