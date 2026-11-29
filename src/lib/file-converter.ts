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

export async function prepareUploadFile(file: File): Promise<FileConvertResult> {
  const isImage =
    file.type.startsWith("image/") ||
    /\.(jpe?g|png|webp)$/i.test(file.name);

  if (file.size <= TARGET_COMPRESSED_BYTES || (!isImage && file.size <= MAX_FILE_SIZE_BYTES)) {
    return { ok: true, file, converted: false };
  }

  const originalMB = formatMB(file.size);

  if (isImage) {
    try {
      const compressed = await compressImageToUnderLimit(file);
      if (compressed && compressed.size <= MAX_FILE_SIZE_BYTES) {
        return {
          ok: true,
          file: compressed,
          converted: true,
          note: `File otomatis dikonversi & dikompres (${originalMB} MB → ${formatMB(compressed.size)} MB).`,
        };
      }
    } catch {
      // Lanjut ke opsi konversi online
    }
    if (file.size <= MAX_FILE_SIZE_BYTES) {
      return { ok: true, file, converted: false };
    }
  }

  const isPdf =
    file.type === "application/pdf" || /\.pdf$/i.test(file.name);

  return {
    ok: false,
    file: null,
    converted: false,
    needsOnlineConvert: true,
    note: `Ukuran "${file.name}" (${originalMB} MB) melebihi batas maksimal ${MAX_FILE_SIZE_MB} MB. Silakan kompres online terlebih dahulu lalu pilih ulang filenya.`,
    converterUrl: isPdf
      ? "https://www.ilovepdf.com/compress_pdf"
      : "https://www.iloveimg.com/compress-image",
    converterLabel: isPdf ? "Kompres PDF Online" : "Kompres Gambar Online",
  };
}
