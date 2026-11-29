export const MAX_FILE_SIZE_MB = 10;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const TARGET_COMPRESSED_BYTES = 3.8 * 1024 * 1024;

export interface FileConvertResult {
  ok: boolean;
  file: File | null;
  converted: boolean;
  note?: string;
  needsOnlineConvert?: boolean;
  converterUrl?: string;
  converterLabel?: string;
}

function formatMB(bytes: number): string {
  return (bytes / (1024 * 1024)).toFixed(2);
}

function sanitizeWinAnsi(text: string): string {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2022/g, "*")
    .replace(/\t/g, "  ")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, " ");
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, mimeType, quality));
}

async function compressImageToUnderLimit(file: File): Promise<File | null> {
  const img = await loadImage(file);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const attempts = [
    { scale: 1.0, quality: 0.82 },
    { scale: 0.85, quality: 0.72 },
    { scale: 0.7, quality: 0.65 },
    { scale: 0.55, quality: 0.55 },
    { scale: 0.4, quality: 0.5 },
  ];

  for (const { scale, quality } of attempts) {
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const blob = await canvasToBlob(canvas, "image/jpeg", quality);
    if (blob && blob.size <= TARGET_COMPRESSED_BYTES) {
      const baseName = file.name.replace(/\.[^.]+$/, "");
      return new File([blob], `${baseName}_kompres.jpg`, {
        type: "image/jpeg",
        lastModified: Date.now(),
      });
    }
  }

  return null;
}

async function convertHeicToJpg(file: File): Promise<File | null> {
  const heic2anyMod = await import("heic2any");
  const heic2any = heic2anyMod.default || heic2anyMod;
  const result = await heic2any({
    blob: file,
    toType: "image/jpeg",
    quality: 0.82,
  });
  const blob = Array.isArray(result) ? result[0] : result;
  if (!blob) return null;

  const baseName = file.name.replace(/\.[^.]+$/, "");
  const jpgFile = new File([blob], `${baseName}.jpg`, {
    type: "image/jpeg",
    lastModified: Date.now(),
  });

  if (jpgFile.size > TARGET_COMPRESSED_BYTES) {
    const compressed = await compressImageToUnderLimit(jpgFile);
    if (compressed) return compressed;
  }

  return jpgFile;
}

async function buildTextPdf(
  title: string,
  rawLines: string[],
  baseName: string
): Promise<File> {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const boldFont = await doc.embedFont(StandardFonts.HelveticaBold);

  const pageWidth = 595;
  const pageHeight = 842;
  const marginX = 48;
  const marginY = 48;
  const maxWidth = pageWidth - marginX * 2;
  const fontSize = 10;
  const lineHeight = 14;

  let page = doc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - marginY;

  const safeTitle = sanitizeWinAnsi(title).slice(0, 90);
  page.drawText(safeTitle, {
    x: marginX,
    y,
    size: 12,
    font: boldFont,
    color: rgb(0.06, 0.17, 0.35),
  });
  y -= 22;

  for (const rawLine of rawLines) {
    const clean = sanitizeWinAnsi(rawLine);
    if (!clean.trim()) {
      y -= lineHeight * 0.7;
      if (y < marginY) {
        page = doc.addPage([pageWidth, pageHeight]);
        y = pageHeight - marginY;
      }
      continue;
    }

    const words = clean.split(" ");
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
        current = candidate;
      } else {
        if (current) {
          page.drawText(current, { x: marginX, y, size: fontSize, font });
          y -= lineHeight;
          if (y < marginY) {
            page = doc.addPage([pageWidth, pageHeight]);
            y = pageHeight - marginY;
          }
        }
        current = word;
      }
    }
    if (current) {
      page.drawText(current, { x: marginX, y, size: fontSize, font });
      y -= lineHeight;
      if (y < marginY) {
        page = doc.addPage([pageWidth, pageHeight]);
        y = pageHeight - marginY;
      }
    }
  }

  const pdfBytes = await doc.save({ useObjectStreams: true });
  return new File([new Uint8Array(pdfBytes)], `${baseName}_konversi.pdf`, {
    type: "application/pdf",
    lastModified: Date.now(),
  });
}

async function convertDocxToPdf(file: File): Promise<File | null> {
  const mammoth = await import("mammoth");
  const arrayBuffer = await file.arrayBuffer();
  const { value } = await mammoth.extractRawText({ arrayBuffer });
  const baseName = file.name.replace(/\.[^.]+$/, "");
  const lines = (value || "").split(/\r?\n/);
  return buildTextPdf(file.name, lines, baseName);
}

async function convertXlsxToPdf(file: File): Promise<File | null> {
  const XLSX = await import("xlsx");
  const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
  const lines: string[] = [];

  for (const sheetName of workbook.SheetNames) {
    lines.push(`=== Sheet: ${sheetName} ===`);
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1 });
    for (const row of rows) {
      if (Array.isArray(row) && row.some((cell) => cell !== null && cell !== undefined && String(cell).trim() !== "")) {
        lines.push(row.map((cell) => (cell === null || cell === undefined ? "" : String(cell))).join(" | "));
      }
    }
    lines.push("");
  }

  const baseName = file.name.replace(/\.[^.]+$/, "");
  return buildTextPdf(file.name, lines, baseName);
}

async function compressPdfToUnderLimit(file: File): Promise<File | null> {
  const { PDFDocument } = await import("pdf-lib");
  const rawBytes = new Uint8Array(await file.arrayBuffer());
  const baseName = file.name.replace(/\.[^.]+$/, "");

  // Tahap 1: Optimasi struktur PDF tanpa menurunkan kualitas (lossless)
  try {
    const srcDoc = await PDFDocument.load(rawBytes, { ignoreEncryption: true });
    const optimizedBytes = await srcDoc.save({ useObjectStreams: true });
    if (optimizedBytes.byteLength <= TARGET_COMPRESSED_BYTES) {
      return new File(
        [new Uint8Array(optimizedBytes)],
        `${baseName}_kompres.pdf`,
        { type: "application/pdf", lastModified: Date.now() }
      );
    }
  } catch {
    // Lanjut ke kompresi render halaman
  }

  // Tahap 2: Render setiap halaman PDF ke JPEG terkompresi lalu kemas ulang jadi PDF standalone
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  const loadingTask = pdfjs.getDocument({ data: rawBytes });
  const pdf = await loadingTask.promise;
  const pageCount = pdf.numPages;

  const attempts = [
    { scale: 1.25, quality: 0.72 },
    { scale: 1.0, quality: 0.6 },
    { scale: 0.8, quality: 0.48 },
    { scale: 0.65, quality: 0.4 },
  ];

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  let smallestBytes: Uint8Array | null = null;

  for (const { scale, quality } of attempts) {
    const outDoc = await PDFDocument.create();

    for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale });
      canvas.width = Math.max(1, Math.round(viewport.width));
      canvas.height = Math.max(1, Math.round(viewport.height));

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({
        canvasContext: ctx,
        canvas,
        viewport,
      }).promise;

      const jpegBlob = await canvasToBlob(canvas, "image/jpeg", quality);
      if (!jpegBlob) continue;

      const jpegBytes = new Uint8Array(await jpegBlob.arrayBuffer());
      const embeddedImg = await outDoc.embedJpg(jpegBytes);

      const origViewport = page.getViewport({ scale: 1 });
      const pdfPage = outDoc.addPage([origViewport.width, origViewport.height]);
      pdfPage.drawImage(embeddedImg, {
        x: 0,
        y: 0,
        width: origViewport.width,
        height: origViewport.height,
      });
    }

    const outBytes = await outDoc.save({ useObjectStreams: true });
    if (!smallestBytes || outBytes.byteLength < smallestBytes.byteLength) {
      smallestBytes = outBytes;
    }

    if (outBytes.byteLength <= TARGET_COMPRESSED_BYTES) {
      return new File([new Uint8Array(outBytes)], `${baseName}_kompres.pdf`, {
        type: "application/pdf",
        lastModified: Date.now(),
      });
    }
  }

  if (smallestBytes && smallestBytes.byteLength <= MAX_FILE_SIZE_BYTES) {
    return new File(
      [new Uint8Array(smallestBytes)],
      `${baseName}_kompres.pdf`,
      { type: "application/pdf", lastModified: Date.now() }
    );
  }

  return null;
}

export async function prepareUploadFile(file: File): Promise<FileConvertResult> {
  const originalMB = formatMB(file.size);
  const lowerName = file.name.toLowerCase();

  const isHeic =
    /\.(heic|heif)$/i.test(lowerName) ||
    file.type === "image/heic" ||
    file.type === "image/heif";
  const isDocx = /\.docx$/i.test(lowerName);
  const isXlsx = /\.(xlsx|xls)$/i.test(lowerName);

  // 1. Konversi otomatis HEIC/HEIF (iPhone) -> JPG
  if (isHeic) {
    try {
      const jpg = await convertHeicToJpg(file);
      if (jpg && jpg.size <= MAX_FILE_SIZE_BYTES) {
        return {
          ok: true,
          file: jpg,
          converted: true,
          note: `Foto HEIC otomatis dikonversi ke JPG (${originalMB} MB → ${formatMB(jpg.size)} MB).`,
        };
      }
    } catch {
      // Fall through
    }
  }

  // 2. Konversi otomatis Word (.docx) -> PDF
  if (isDocx) {
    try {
      const pdf = await convertDocxToPdf(file);
      if (pdf && pdf.size <= MAX_FILE_SIZE_BYTES) {
        return {
          ok: true,
          file: pdf,
          converted: true,
          note: `Dokumen Word (.docx) otomatis dikonversi ke PDF (${originalMB} MB → ${formatMB(pdf.size)} MB).`,
        };
      }
    } catch {
      // Fall through ke upload asli jika masih <= 10 MB
    }
    if (file.size <= MAX_FILE_SIZE_BYTES) {
      return { ok: true, file, converted: false };
    }
  }

  // 3. Konversi otomatis Excel (.xlsx/.xls) -> PDF
  if (isXlsx) {
    try {
      const pdf = await convertXlsxToPdf(file);
      if (pdf && pdf.size <= MAX_FILE_SIZE_BYTES) {
        return {
          ok: true,
          file: pdf,
          converted: true,
          note: `Dokumen Excel otomatis dikonversi ke PDF (${originalMB} MB → ${formatMB(pdf.size)} MB).`,
        };
      }
    } catch {
      // Fall through ke upload asli jika masih <= 10 MB
    }
    if (file.size <= MAX_FILE_SIZE_BYTES) {
      return { ok: true, file, converted: false };
    }
  }

  if (file.size <= TARGET_COMPRESSED_BYTES) {
    return { ok: true, file, converted: false };
  }

  const isImage =
    file.type.startsWith("image/") ||
    /\.(jpe?g|png|webp)$/i.test(lowerName);
  const isPdf =
    file.type === "application/pdf" || /\.pdf$/i.test(lowerName);

  if (isImage) {
    try {
      const compressed = await compressImageToUnderLimit(file);
      if (compressed && compressed.size <= MAX_FILE_SIZE_BYTES) {
        return {
          ok: true,
          file: compressed,
          converted: true,
          note: `Gambar otomatis dikompres langsung di aplikasi (${originalMB} MB → ${formatMB(compressed.size)} MB).`,
        };
      }
    } catch {
      // Fall through
    }
    if (file.size <= MAX_FILE_SIZE_BYTES) {
      return { ok: true, file, converted: false };
    }
  }

  if (isPdf) {
    try {
      const compressed = await compressPdfToUnderLimit(file);
      if (compressed && compressed.size <= MAX_FILE_SIZE_BYTES) {
        return {
          ok: true,
          file: compressed,
          converted: true,
          note: `PDF otomatis dikompres langsung di aplikasi (${originalMB} MB → ${formatMB(compressed.size)} MB).`,
        };
      }
    } catch {
      // Fall through
    }
    if (file.size <= MAX_FILE_SIZE_BYTES) {
      return { ok: true, file, converted: false };
    }
  }

  return {
    ok: false,
    file: null,
    converted: false,
    note: `Ukuran "${file.name}" (${originalMB} MB) masih melebihi batas ${MAX_FILE_SIZE_MB} MB setelah dikompres otomatis. Silakan pecah dokumen atau turunkan resolusi scan terlebih dahulu.`,
  };
}
