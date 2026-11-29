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
  if (file.size <= TARGET_COMPRESSED_BYTES) {
    return { ok: true, file, converted: false };
  }

  const originalMB = formatMB(file.size);
  const isImage =
    file.type.startsWith("image/") ||
    /\.(jpe?g|png|webp)$/i.test(file.name);
  const isPdf =
    file.type === "application/pdf" || /\.pdf$/i.test(file.name);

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
