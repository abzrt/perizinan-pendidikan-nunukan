"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { DiktumItem, formatTanggalID } from "@/lib/constants";

export interface SkPaperData {
  setting: {
    kopLine1: string;
    kopLine2: string;
    kopAddress: string;
    kopContact: string;
    logoUrl: string;
    cityName: string;
  };
  skNumber: string;
  tentang: string;
  jenisSk: string;
  issuedDate: string | Date;
  validFrom: string | Date;
  validUntil?: string | Date | null;
  paperSize: "F4" | "A4" | string;
  verificationCode: string;
  workflowStatus?: string;
  school: {
    name: string;
    npsn: string;
    jenjang: string;
    subJenjang: string;
    statusSekolah: string;
    address: string;
    village: string;
    districtName: string;
    principalName: string;
    foundationName?: string;
    aktaNotarisNo?: string;
    skKemenkumhamNo?: string;
  };
  signatory: {
    name: string;
    nip: string;
    pangkatGolongan: string;
    jabatan: string;
  };
  menimbang: string[];
  mengingat: string[];
  memperhatikan: string[];
  diktum: DiktumItem[];
  tembusan: string[];
}

export function SkPaperPreview({
  data,
  scale = 1,
}: {
  data: SkPaperData;
  scale?: number;
}) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  useEffect(() => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    const verifyUrl = `${origin}/verifikasi/${encodeURIComponent(
      data.verificationCode || "DRAFT"
    )}`;

    QRCode.toDataURL(verifyUrl, {
      width: 140,
      margin: 1,
      color: { dark: "#0F2C59", light: "#FFFFFF" },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [data.verificationCode]);

  const isF4 = data.paperSize !== "A4";
  const showWatermark =
    data.workflowStatus && !["TERBIT"].includes(data.workflowStatus);

  return (
    <div
      className="print-only-container flex justify-center"
      style={{
        transform: scale !== 1 ? `scale(${scale})` : undefined,
        transformOrigin: "top center",
      }}
    >
      <div
        className={`sk-paper-sheet relative shadow-xl border border-slate-300 ${
          isF4 ? "sk-paper-f4" : "sk-paper-a4"
        }`}
      >
        {/* Subtle DRAFT watermark on screen only if not TERBIT */}
        {showWatermark && (
          <div className="no-print pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden opacity-[0.06] select-none">
            <span className="-rotate-45 text-[96px] font-extrabold tracking-widest text-slate-900">
              {data.workflowStatus}
            </span>
          </div>
        )}

        {/* KOP SURAT */}
        <div className="flex items-center gap-4 border-b-[3px] border-double border-black pb-2.5 mb-4">
          <div className="w-[64px] shrink-0 flex justify-center">
            <img
              src={
                data.setting.logoUrl && !data.setting.logoUrl.endsWith(".svg")
                  ? data.setting.logoUrl
                  : "/assets/logo-nunukan.png"
              }
              alt="Lambang Kabupaten Nunukan"
              className="h-[78px] w-auto object-contain"
            />
          </div>
          <div className="flex-1 text-center pr-6">
            <div className="text-[14pt] font-bold tracking-wide leading-tight uppercase">
              {data.setting.kopLine1}
            </div>
            <div className="text-[17pt] font-bold tracking-wider leading-tight uppercase mt-0.5">
              {data.setting.kopLine2}
            </div>
            <div className="text-[9pt] leading-snug mt-1">
              {data.setting.kopAddress}
            </div>
            <div className="text-[8.5pt] leading-snug">
              {data.setting.kopContact}
            </div>
          </div>
        </div>

        {/* JUDUL KEPUTUSAN */}
        <div className="text-center mb-4">
          <div className="text-[11.5pt] font-bold uppercase leading-snug">
            KEPUTUSAN {data.signatory.jabatan}
          </div>
          <div className="text-[11pt] font-bold mt-0.5">
            NOMOR : {data.skNumber || "... / ... / Disdik / ..."}
          </div>
          <div className="text-[11pt] font-bold uppercase mt-3">TENTANG</div>
          <div className="text-[11pt] font-bold uppercase mt-1 leading-snug max-w-[92%] mx-auto">
            {data.tentang || "JUDUL KEPUTUSAN IZIN SATUAN PENDIDIKAN"}
          </div>
          <div className="text-[11pt] font-bold uppercase mt-4">
            {data.signatory.jabatan},
          </div>
        </div>

        {/* KONSIDERANS: MENIMBANG, MENGINGAT, MEMPERHATIKAN */}
        <table className="w-full border-collapse text-[10.5pt] leading-[1.45] mb-3">
          <tbody>
            {data.menimbang.map((item, idx) => (
              <tr key={`menimbang-${idx}`} className="align-top">
                <td className="w-[18%] py-0.5 pr-1">
                  {idx === 0 ? "Menimbang" : ""}
                </td>
                <td className="w-[2.5%] py-0.5">{idx === 0 ? ":" : ""}</td>
                <td className="w-[4.5%] py-0.5">
                  {String.fromCharCode(97 + idx)}.
                </td>
                <td className="w-[75%] py-0.5 text-justify">{item}</td>
              </tr>
            ))}

            {data.mengingat.length > 0 && (
              <tr>
                <td colSpan={4} className="h-2" />
              </tr>
            )}
            {data.mengingat.map((item, idx) => (
              <tr key={`mengingat-${idx}`} className="align-top">
                <td className="w-[18%] py-0.5 pr-1">
                  {idx === 0 ? "Mengingat" : ""}
                </td>
                <td className="w-[2.5%] py-0.5">{idx === 0 ? ":" : ""}</td>
                <td className="w-[4.5%] py-0.5">{idx + 1}.</td>
                <td className="w-[75%] py-0.5 text-justify">{item}</td>
              </tr>
            ))}

            {data.memperhatikan.length > 0 && (
              <tr>
                <td colSpan={4} className="h-2" />
              </tr>
            )}
            {data.memperhatikan.map((item, idx) => (
              <tr key={`memperhatikan-${idx}`} className="align-top">
                <td className="w-[18%] py-0.5 pr-1">
                  {idx === 0 ? "Memperhatikan" : ""}
                </td>
                <td className="w-[2.5%] py-0.5">{idx === 0 ? ":" : ""}</td>
                <td className="w-[4.5%] py-0.5">{idx + 1}.</td>
                <td className="w-[75%] py-0.5 text-justify">{item}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* MEMUTUSKAN */}
        <div className="text-center text-[11pt] font-bold tracking-wider my-3">
          MEMUTUSKAN :
        </div>

        {/* DIKTUM */}
        <table className="w-full border-collapse text-[10.5pt] leading-[1.45] mb-5">
          <tbody>
            <tr className="align-top">
              <td className="w-[18%] py-0.5 font-bold">Menetapkan</td>
              <td className="w-[2.5%] py-0.5">:</td>
              <td className="w-[79.5%] py-0.5" />
            </tr>
            {data.diktum.map((d, idx) => (
              <tr key={`diktum-${idx}`} className="align-top">
                <td className="w-[18%] pt-2 pr-1 font-bold">{d.label}</td>
                <td className="w-[2.5%] pt-2">:</td>
                <td className="w-[79.5%] pt-2 text-justify">
                  <div>{d.text}</div>

                  {/* Tabel Identitas Sekolah pada Diktum KESATU */}
                  {idx === 0 && (
                    <table className="w-full border-collapse mt-2 mb-1.5 text-[10.5pt]">
                      <tbody>
                        <tr className="align-top">
                          <td className="w-[38%] py-0.5">Nama Satuan Pendidikan</td>
                          <td className="w-[3%] py-0.5">:</td>
                          <td className="w-[59%] py-0.5 font-bold">
                            {data.school.name || "-"}
                          </td>
                        </tr>
                        <tr className="align-top">
                          <td className="py-0.5">NPSN</td>
                          <td className="py-0.5">:</td>
                          <td className="py-0.5">
                            {data.school.npsn || "Dalam Proses Penerbitan"}
                          </td>
                        </tr>
                        <tr className="align-top">
                          <td className="py-0.5">Jenjang / Bentuk Pendidikan</td>
                          <td className="py-0.5">:</td>
                          <td className="py-0.5">
                            {data.school.jenjang} ({data.school.subJenjang})
                          </td>
                        </tr>
                        <tr className="align-top">
                          <td className="py-0.5">Status Satuan Pendidikan</td>
                          <td className="py-0.5">:</td>
                          <td className="py-0.5">
                            {data.school.statusSekolah === "NEGERI"
                              ? "Negeri"
                              : "Swasta"}
                          </td>
                        </tr>
                        <tr className="align-top">
                          <td className="py-0.5">Penyelenggara / Yayasan</td>
                          <td className="py-0.5">:</td>
                          <td className="py-0.5">
                            {data.school.statusSekolah === "SWASTA"
                              ? data.school.foundationName || "-"
                              : "Pemerintah Kabupaten Nunukan"}
                          </td>
                        </tr>
                        {data.school.statusSekolah === "SWASTA" &&
                          data.school.aktaNotarisNo && (
                            <tr className="align-top">
                              <td className="py-0.5">Akta Notaris / Kemenkumham</td>
                              <td className="py-0.5">:</td>
                              <td className="py-0.5">
                                No. {data.school.aktaNotarisNo}
                                {data.school.skKemenkumhamNo
                                  ? ` / ${data.school.skKemenkumhamNo}`
                                  : ""}
                              </td>
                            </tr>
                          )}
                        <tr className="align-top">
                          <td className="py-0.5">Alamat Lengkap</td>
                          <td className="py-0.5">:</td>
                          <td className="py-0.5">
                            {data.school.address}
                            {data.school.village
                              ? `, Desa/Kel. ${data.school.village}`
                              : ""}
                          </td>
                        </tr>
                        <tr className="align-top">
                          <td className="py-0.5">Kecamatan / Kabupaten</td>
                          <td className="py-0.5">:</td>
                          <td className="py-0.5">
                            Kecamatan {data.school.districtName}, Kabupaten Nunukan,
                            Provinsi Kalimantan Utara
                          </td>
                        </tr>
                        <tr className="align-top">
                          <td className="py-0.5">Kepala Satuan Pendidikan</td>
                          <td className="py-0.5">:</td>
                          <td className="py-0.5">
                            {data.school.principalName || "-"}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* BLOK PENGESAHAN + QR CODE VERIFIKASI */}
        <div className="flex items-end justify-between mt-7 gap-4 break-inside-avoid">
          {/* QR Verification */}
          <div className="flex flex-col items-start">
            {qrDataUrl && (
              <img
                src={qrDataUrl}
                alt="QR Verifikasi SK"
                className="h-[84px] w-[84px] border border-slate-200 p-0.5 bg-white"
              />
            )}
            <div className="text-[8pt] text-slate-700 mt-1 leading-tight">
              <div className="font-semibold">
                Kode: {data.verificationCode || "AUTO-GENERATED"}
              </div>
              <div className="italic">Pindai QR untuk verifikasi keaslian SK</div>
            </div>
          </div>

          {/* Signature Block */}
          <div className="w-[52%] text-[10.5pt] leading-[1.4]">
            <table className="w-full border-collapse mb-2">
              <tbody>
                <tr>
                  <td className="w-[38%]">Ditetapkan di</td>
                  <td className="w-[5%]">:</td>
                  <td>{data.setting.cityName || "Nunukan"}</td>
                </tr>
                <tr>
                  <td>Pada tanggal</td>
                  <td>:</td>
                  <td>{formatTanggalID(data.issuedDate)}</td>
                </tr>
              </tbody>
            </table>

            <div className="font-bold uppercase leading-snug">
              {data.signatory.jabatan},
            </div>
            <div className="h-[62px]" />
            <div className="font-bold underline">{data.signatory.name}</div>
            <div>{data.signatory.pangkatGolongan}</div>
            <div>NIP. {data.signatory.nip}</div>
          </div>
        </div>

        {/* TEMBUSAN */}
        {data.tembusan.length > 0 && (
          <div className="mt-6 text-[9.5pt] leading-[1.38] break-inside-avoid">
            <div className="font-bold underline mb-1">
              Tembusan disampaikan kepada Yth.:
            </div>
            <ol className="list-decimal pl-5 space-y-0.5">
              {data.tembusan.map((t, idx) => (
                <li key={`tembusan-${idx}`}>{t}</li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
