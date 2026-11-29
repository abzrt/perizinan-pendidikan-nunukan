import crypto from "crypto";
import { DiktumItem, formatTanggalID, getMonthRoman, JENJANG_OPTIONS } from "./constants";

export interface TemplateVariables {
  nama_sekolah: string;
  npsn: string;
  jenjang: string;
  jenjang_lengkap: string;
  sub_jenjang: string;
  status_sekolah: string;
  alamat_lengkap: string;
  desa: string;
  kecamatan: string;
  kepala_sekolah: string;
  yayasan_nama: string;
  akta_notaris: string;
  sk_kemenkumham: string;
  jenis_sk_label: string;
  tipe_permohonan_label: string;
  masa_berlaku_teks: string;
  berlaku_mulai: string;
  berlaku_sampai: string;
  surat_permohonan: string;
  berita_acara: string;
}

export function interpolateText(template: string, vars: TemplateVariables): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
    const val = (vars as unknown as Record<string, string>)[key];
    return val !== undefined ? val : "";
  });
}

export function buildVariables(params: {
  school: {
    name: string;
    npsn?: string;
    jenjang: string;
    subJenjang: string;
    statusSekolah: string;
    address: string;
    village?: string;
    principalName?: string;
    district?: { name: string } | null;
    foundation?: {
      name: string;
      aktaNotarisNo?: string;
      aktaNotarisDate?: string;
      notarisName?: string;
      skKemenkumhamNo?: string;
      skKemenkumhamDate?: string;
    } | null;
  };
  jenisSk: string;
  tipePermohonan: string;
  validFrom: Date | string;
  validUntil?: Date | string | null;
  validityYears?: number;
  suratPermohonanNo?: string;
  suratPermohonanDate?: string;
  beritaAcaraNo?: string;
  beritaAcaraDate?: string;
}): TemplateVariables {
  const { school, jenisSk, tipePermohonan, validFrom, validUntil, validityYears } = params;
  const jenjangInfo = JENJANG_OPTIONS.find((j) => j.value === school.jenjang);
  const kecamatanName = school.district?.name || "Nunukan";
  const desaStr = school.village ? `Desa/Kelurahan ${school.village}, ` : "";
  const alamatLengkap = `${school.address}, ${desaStr}Kecamatan ${kecamatanName}, Kabupaten Nunukan, Provinsi Kalimantan Utara`;

  const yayasanNama =
    school.statusSekolah === "SWASTA"
      ? school.foundation?.name || "Yayasan Penyelenggara Pendidikan"
      : "Pemerintah Kabupaten Nunukan";

  const aktaParts = [];
  if (school.foundation?.aktaNotarisNo) aktaParts.push(`Nomor ${school.foundation.aktaNotarisNo}`);
  if (school.foundation?.aktaNotarisDate) aktaParts.push(`tanggal ${formatTanggalID(school.foundation.aktaNotarisDate)}`);
  if (school.foundation?.notarisName) aktaParts.push(`Notaris ${school.foundation.notarisName}`);
  const aktaNotaris = aktaParts.length > 0 ? aktaParts.join(" ") : "sesuai akta pendirian yayasan";

  const kemenkumhamParts = [];
  if (school.foundation?.skKemenkumhamNo) kemenkumhamParts.push(`Nomor ${school.foundation.skKemenkumhamNo}`);
  if (school.foundation?.skKemenkumhamDate) kemenkumhamParts.push(`tanggal ${formatTanggalID(school.foundation.skKemenkumhamDate)}`);
  const skKemenkumham = kemenkumhamParts.length > 0 ? kemenkumhamParts.join(" ") : "sesuai pengesahan Kementerian Hukum dan HAM RI";

  const validFromStr = formatTanggalID(validFrom);
  const validUntilStr = validUntil ? formatTanggalID(validUntil) : "";

  let masaBerlakuTeks = "selama satuan pendidikan yang bersangkutan masih aktif menyelenggarakan kegiatan pendidikan dan memenuhi ketentuan peraturan perundang-undangan";
  if (validUntil) {
    const yearsLabel = validityYears && validityYears > 0 ? `selama ${validityYears} (lima) tahun `.replace("(lima)", yearsLabelWords(validityYears)) : "";
    masaBerlakuTeks = `${yearsLabel}terhitung mulai tanggal ${validFromStr} sampai dengan tanggal ${validUntilStr} dan dapat diperpanjang sesuai ketentuan yang berlaku`;
  }

  const suratPermohonan = params.suratPermohonanNo
    ? `Nomor ${params.suratPermohonanNo}${params.suratPermohonanDate ? ` tanggal ${formatTanggalID(params.suratPermohonanDate)}` : ""}`
    : "sesuai berkas permohonan yang diterima Dinas Pendidikan Kabupaten Nunukan";

  const beritaAcara = params.beritaAcaraNo
    ? `Nomor ${params.beritaAcaraNo}${params.beritaAcaraDate ? ` tanggal ${formatTanggalID(params.beritaAcaraDate)}` : ""}`
    : "sesuai hasil verifikasi lapangan Tim Teknis Dinas Pendidikan Kabupaten Nunukan";

  const jenisSkLabel = jenisSk === "PENDIRIAN" ? "IZIN PENDIRIAN" : "IZIN OPERASIONAL";
  const tipeLabel =
    tipePermohonan === "PERPANJANGAN"
      ? "PERPANJANGAN "
      : tipePermohonan === "PERUBAHAN"
      ? "PERUBAHAN "
      : "";

  return {
    nama_sekolah: school.name,
    npsn: school.npsn || "Dalam Proses Penerbitan",
    jenjang: school.jenjang,
    jenjang_lengkap: jenjangInfo?.full || school.jenjang,
    sub_jenjang: school.subJenjang || school.jenjang,
    status_sekolah: school.statusSekolah === "NEGERI" ? "Negeri" : "Swasta",
    alamat_lengkap: alamatLengkap,
    desa: school.village || "-",
    kecamatan: kecamatanName,
    kepala_sekolah: school.principalName || "-",
    yayasan_nama: yayasanNama,
    akta_notaris: aktaNotaris,
    sk_kemenkumham: skKemenkumham,
    jenis_sk_label: jenisSkLabel,
    tipe_permohonan_label: tipeLabel,
    masa_berlaku_teks: masaBerlakuTeks,
    berlaku_mulai: validFromStr,
    berlaku_sampai: validUntilStr || "Selama Memenuhi Ketentuan",
    surat_permohonan: suratPermohonan,
    berita_acara: beritaAcara,
  };
}

function yearsLabelWords(n: number): string {
  const map: Record<number, string> = {
    1: "(satu)",
    2: "(dua)",
    3: "(tiga)",
    4: "(empat)",
    5: "(lima)",
    6: "(enam)",
    10: "(sepuluh)",
  };
  return map[n] || `(${n})`;
}

export function renderTemplateContent(params: {
  titleTemplate: string;
  menimbang: string[];
  mengingat: string[];
  diktum: DiktumItem[];
  tembusan: string[];
  vars: TemplateVariables;
}) {
  const { titleTemplate, menimbang, mengingat, diktum, tembusan, vars } = params;

  const tentang = interpolateText(titleTemplate, vars).toUpperCase();
  const renderedMenimbang = menimbang.map((m) => interpolateText(m, vars));
  const renderedMengingat = mengingat.map((m) => interpolateText(m, vars));
  const renderedMemperhatikan = [
    `Surat Permohonan dari ${vars.yayasan_nama} ${vars.surat_permohonan} perihal Permohonan ${vars.tipe_permohonan_label}${vars.jenis_sk_label} Satuan Pendidikan ${vars.nama_sekolah};`,
    `Berita Acara Hasil Verifikasi dan Visitasi Lapangan Tim Teknis Dinas Pendidikan Kabupaten Nunukan ${vars.berita_acara} tentang Kelayakan Penyelenggaraan ${vars.nama_sekolah}.`,
  ];
  const renderedDiktum = diktum.map((d) => ({
    label: d.label,
    text: interpolateText(d.text, vars),
  }));
  const renderedTembusan = tembusan.map((t) => interpolateText(t, vars));

  return {
    tentang,
    menimbang: renderedMenimbang,
    mengingat: renderedMengingat,
    memperhatikan: renderedMemperhatikan,
    diktum: renderedDiktum,
    tembusan: renderedTembusan,
  };
}

export function formatSkNumber(params: {
  pattern: string;
  classificationCode: string;
  bidangCode: string;
  sequenceNumber: number;
  issuedDate: Date | string;
}): string {
  const d = typeof params.issuedDate === "string" ? new Date(params.issuedDate) : params.issuedDate;
  const year = Number.isNaN(d.getTime()) ? new Date().getFullYear() : d.getFullYear();
  const urut = String(params.sequenceNumber).padStart(3, "0");
  const romawi = getMonthRoman(d);

  return params.pattern
    .replace("{kode}", params.classificationCode)
    .replace("{urut}", urut)
    .replace("{bidang}", params.bidangCode)
    .replace("{romawi}", romawi)
    .replace("{tahun}", String(year));
}

export function generateVerificationCode(year?: number): string {
  const y = year || new Date().getFullYear();
  const rand = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `NNK-${y}-${rand}`;
}
