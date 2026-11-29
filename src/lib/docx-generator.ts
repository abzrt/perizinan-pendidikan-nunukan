import fs from "fs";
import path from "path";
import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
  VerticalAlign,
} from "docx";
import QRCode from "qrcode";
import { DiktumItem, formatTanggalID } from "./constants";

export interface SkDocxPayload {
  setting: {
    kopLine1: string;
    kopLine2: string;
    kopAddress: string;
    kopContact: string;
    cityName: string;
  };
  skNumber: string;
  tentang: string;
  jenisSk: string;
  issuedDate: Date | string;
  validFrom: Date | string;
  validUntil?: Date | string | null;
  paperSize: string; // F4 | A4
  verificationCode: string;
  verifyUrl: string;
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

const FONT = "Times New Roman";
const SIZE_BODY = 22; // 11pt in half-points
const SIZE_SMALL = 20; // 10pt
const SIZE_TITLE = 24; // 12pt

const NO_BORDERS = {
  top: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  bottom: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
};

function makeListSectionRows(heading: string, items: string[], lettered = false): TableRow[] {
  if (!items.length) return [];
  return items.map((item, idx) => {
    const marker = lettered ? `${String.fromCharCode(97 + idx)}.` : `${idx + 1}.`;
    return new TableRow({
      children: [
        new TableCell({
          width: { size: 18, type: WidthType.PERCENTAGE },
          borders: NO_BORDERS,
          children: [
            new Paragraph({
              spacing: { after: 80, line: 276 },
              children: [new TextRun({ text: idx === 0 ? heading : "", font: FONT, size: SIZE_BODY })],
            }),
          ],
        }),
        new TableCell({
          width: { size: 3, type: WidthType.PERCENTAGE },
          borders: NO_BORDERS,
          children: [
            new Paragraph({
              spacing: { after: 80, line: 276 },
              children: [new TextRun({ text: idx === 0 ? ":" : "", font: FONT, size: SIZE_BODY })],
            }),
          ],
        }),
        new TableCell({
          width: { size: 5, type: WidthType.PERCENTAGE },
          borders: NO_BORDERS,
          children: [
            new Paragraph({
              spacing: { after: 80, line: 276 },
              children: [new TextRun({ text: marker, font: FONT, size: SIZE_BODY })],
            }),
          ],
        }),
        new TableCell({
          width: { size: 74, type: WidthType.PERCENTAGE },
          borders: NO_BORDERS,
          children: [
            new Paragraph({
              alignment: AlignmentType.JUSTIFIED,
              spacing: { after: 80, line: 276 },
              children: [new TextRun({ text: item, font: FONT, size: SIZE_BODY })],
            }),
          ],
        }),
      ],
    });
  });
}

function makeSchoolIdentityTable(school: SkDocxPayload["school"]): Table {
  const rows: [string, string][] = [
    ["Nama Satuan Pendidikan", school.name],
    ["NPSN", school.npsn || "Dalam Proses Penerbitan"],
    ["Jenjang / Bentuk Pendidikan", `${school.jenjang} (${school.subJenjang})`],
    ["Status Satuan Pendidikan", school.statusSekolah === "NEGERI" ? "Negeri" : "Swasta"],
    [
      "Penyelenggara / Yayasan",
      school.statusSekolah === "SWASTA"
        ? school.foundationName || "-"
        : "Pemerintah Kabupaten Nunukan",
    ],
  ];

  if (school.statusSekolah === "SWASTA" && school.aktaNotarisNo) {
    rows.push(["Akta Notaris / Kemenkumham", `${school.aktaNotarisNo}${school.skKemenkumhamNo ? ` / ${school.skKemenkumhamNo}` : ""}`]);
  }

  rows.push(
    ["Alamat", `${school.address}${school.village ? `, Desa/Kel. ${school.village}` : ""}`],
    ["Kecamatan / Kabupaten", `Kecamatan ${school.districtName}, Kabupaten Nunukan, Kalimantan Utara`],
    ["Kepala Satuan Pendidikan", school.principalName || "-"]
  );

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: rows.map(
      ([label, val]) =>
        new TableRow({
          children: [
            new TableCell({
              width: { size: 36, type: WidthType.PERCENTAGE },
              borders: NO_BORDERS,
              children: [
                new Paragraph({
                  spacing: { after: 40, line: 260 },
                  children: [new TextRun({ text: label, font: FONT, size: SIZE_BODY })],
                }),
              ],
            }),
            new TableCell({
              width: { size: 4, type: WidthType.PERCENTAGE },
              borders: NO_BORDERS,
              children: [
                new Paragraph({
                  spacing: { after: 40, line: 260 },
                  children: [new TextRun({ text: ":", font: FONT, size: SIZE_BODY })],
                }),
              ],
            }),
            new TableCell({
              width: { size: 60, type: WidthType.PERCENTAGE },
              borders: NO_BORDERS,
              children: [
                new Paragraph({
                  spacing: { after: 40, line: 260 },
                  children: [
                    new TextRun({
                      text: val,
                      font: FONT,
                      size: SIZE_BODY,
                      bold: label === "Nama Satuan Pendidikan",
                    }),
                  ],
                }),
              ],
            }),
          ],
        })
    ),
  });
}

export async function generateSkDocxBuffer(payload: SkDocxPayload): Promise<Buffer> {
  // F4 (215mm x 330mm) = 12189 x 18709 twips; A4 (210mm x 297mm) = 11906 x 16838 twips
  const isF4 = payload.paperSize === "F4";
  const pageWidth = isF4 ? 12189 : 11906;
  const pageHeight = isF4 ? 18709 : 16838;

  const qrBuffer = await QRCode.toBuffer(payload.verifyUrl, {
    width: 140,
    margin: 1,
    color: { dark: "#0F2C59", light: "#FFFFFF" },
  });

  let logoBuffer: Buffer | null = null;
  try {
    const logoPath = path.join(process.cwd(), "public", "assets", "logo-nunukan.png");
    if (fs.existsSync(logoPath)) {
      logoBuffer = fs.readFileSync(logoPath);
    }
  } catch {
    logoBuffer = null;
  }

  const kopTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 15, type: WidthType.PERCENTAGE },
            verticalAlign: VerticalAlign.CENTER,
            borders: {
              ...NO_BORDERS,
              bottom: { style: BorderStyle.DOUBLE, size: 12, color: "000000" },
            },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 80 },
                children: logoBuffer
                  ? [
                      new ImageRun({
                        data: logoBuffer,
                        transformation: { width: 58, height: 72 },
                        type: "png",
                      }),
                    ]
                  : [],
              }),
            ],
          }),
          new TableCell({
            width: { size: 85, type: WidthType.PERCENTAGE },
            verticalAlign: VerticalAlign.CENTER,
            borders: {
              ...NO_BORDERS,
              bottom: { style: BorderStyle.DOUBLE, size: 12, color: "000000" },
            },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 20 },
                children: [
                  new TextRun({
                    text: payload.setting.kopLine1.toUpperCase(),
                    font: FONT,
                    size: 28,
                    bold: true,
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 40 },
                children: [
                  new TextRun({
                    text: payload.setting.kopLine2.toUpperCase(),
                    font: FONT,
                    size: 32,
                    bold: true,
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 20 },
                children: [
                  new TextRun({
                    text: payload.setting.kopAddress,
                    font: FONT,
                    size: 18,
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 80 },
                children: [
                  new TextRun({
                    text: payload.setting.kopContact,
                    font: FONT,
                    size: 18,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  const diktumRows: TableRow[] = payload.diktum.map((d, idx) => {
    const cellChildren: (Paragraph | Table)[] = [
      new Paragraph({
        alignment: AlignmentType.JUSTIFIED,
        spacing: { after: 80, line: 276 },
        children: [new TextRun({ text: d.text, font: FONT, size: SIZE_BODY })],
      }),
    ];

    if (idx === 0) {
      cellChildren.push(makeSchoolIdentityTable(payload.school));
      cellChildren.push(new Paragraph({ spacing: { after: 80 } }));
    }

    return new TableRow({
      children: [
        new TableCell({
          width: { size: 18, type: WidthType.PERCENTAGE },
          borders: NO_BORDERS,
          children: [
            new Paragraph({
              spacing: { after: 80, line: 276 },
              children: [new TextRun({ text: d.label, font: FONT, size: SIZE_BODY, bold: true })],
            }),
          ],
        }),
        new TableCell({
          width: { size: 3, type: WidthType.PERCENTAGE },
          borders: NO_BORDERS,
          children: [
            new Paragraph({
              spacing: { after: 80, line: 276 },
              children: [new TextRun({ text: ":", font: FONT, size: SIZE_BODY })],
            }),
          ],
        }),
        new TableCell({
          width: { size: 79, type: WidthType.PERCENTAGE },
          borders: NO_BORDERS,
          children: cellChildren,
        }),
      ],
    });
  });

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: pageWidth, height: pageHeight },
            margin: {
              top: 1000,
              bottom: 1000,
              left: 1400,
              right: 1150,
            },
          },
        },
        children: [
          // KOP SURAT DENGAN LAMBANG RESMI KABUPATEN NUNUKAN
          kopTable,

          // JUDUL SK
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 160, after: 40 },
            children: [
              new TextRun({
                text: `KEPUTUSAN ${payload.signatory.jabatan.toUpperCase()}`,
                font: FONT,
                size: SIZE_TITLE,
                bold: true,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: `NOMOR : ${payload.skNumber}`,
                font: FONT,
                size: SIZE_BODY,
                bold: true,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: "TENTANG",
                font: FONT,
                size: SIZE_BODY,
                bold: true,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 180 },
            children: [
              new TextRun({
                text: payload.tentang.toUpperCase(),
                font: FONT,
                size: SIZE_BODY,
                bold: true,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 160 },
            children: [
              new TextRun({
                text: `${payload.signatory.jabatan.toUpperCase()},`,
                font: FONT,
                size: SIZE_BODY,
                bold: true,
              }),
            ],
          }),

          // MENIMBANG, MENGINGAT, MEMPERHATIKAN
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              ...makeListSectionRows("Menimbang", payload.menimbang, true),
              ...makeListSectionRows("Mengingat", payload.mengingat, false),
              ...makeListSectionRows("Memperhatikan", payload.memperhatikan, false),
            ],
          }),

          // MEMUTUSKAN
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 180, after: 80 },
            children: [
              new TextRun({
                text: "MEMUTUSKAN :",
                font: FONT,
                size: SIZE_BODY,
                bold: true,
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: "Menetapkan :",
                font: FONT,
                size: SIZE_BODY,
                bold: true,
              }),
            ],
          }),

          // DIKTUM
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: diktumRows,
          }),

          // BLOK PENGESAHAN + QR CODE
          new Paragraph({ spacing: { before: 220 } }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 46, type: WidthType.PERCENTAGE },
                    borders: NO_BORDERS,
                    verticalAlign: VerticalAlign.BOTTOM,
                    children: [
                      new Paragraph({
                        spacing: { after: 40 },
                        children: [
                          new ImageRun({
                            data: qrBuffer,
                            transformation: { width: 88, height: 88 },
                            type: "png",
                          }),
                        ],
                      }),
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: `Kode Verifikasi: ${payload.verificationCode}`,
                            font: FONT,
                            size: 16,
                            italics: true,
                          }),
                        ],
                      }),
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: "Pindai QR untuk cek keaslian SK",
                            font: FONT,
                            size: 16,
                            italics: true,
                          }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 54, type: WidthType.PERCENTAGE },
                    borders: NO_BORDERS,
                    children: [
                      new Paragraph({
                        spacing: { after: 20 },
                        children: [
                          new TextRun({
                            text: `Ditetapkan di ${payload.setting.cityName}`,
                            font: FONT,
                            size: SIZE_BODY,
                          }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { after: 100 },
                        children: [
                          new TextRun({
                            text: `Pada tanggal ${formatTanggalID(payload.issuedDate)}`,
                            font: FONT,
                            size: SIZE_BODY,
                          }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { after: 760 },
                        children: [
                          new TextRun({
                            text: payload.signatory.jabatan.toUpperCase() + ",",
                            font: FONT,
                            size: SIZE_BODY,
                            bold: true,
                          }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { after: 20 },
                        children: [
                          new TextRun({
                            text: payload.signatory.name,
                            font: FONT,
                            size: SIZE_BODY,
                            bold: true,
                            underline: {},
                          }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { after: 20 },
                        children: [
                          new TextRun({
                            text: payload.signatory.pangkatGolongan,
                            font: FONT,
                            size: SIZE_BODY,
                          }),
                        ],
                      }),
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: `NIP. ${payload.signatory.nip}`,
                            font: FONT,
                            size: SIZE_BODY,
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),

          // TEMBUSAN
          ...(payload.tembusan.length > 0
            ? [
                new Paragraph({
                  spacing: { before: 240, after: 40 },
                  children: [
                    new TextRun({
                      text: "Tembusan disampaikan kepada Yth.:",
                      font: FONT,
                      size: SIZE_SMALL,
                      bold: true,
                      underline: {},
                    }),
                  ],
                }),
                ...payload.tembusan.map(
                  (t, idx) =>
                    new Paragraph({
                      spacing: { after: 20 },
                      children: [
                        new TextRun({
                          text: `${idx + 1}. ${t}`,
                          font: FONT,
                          size: SIZE_SMALL,
                        }),
                      ],
                    })
                ),
              ]
            : []),
        ],
      },
    ],
  });

  return Buffer.from(await Packer.toBuffer(doc));
}
