export async function uploadToGoogleDrive(params: {
  buffer: Buffer;
  fileName: string;
  mimeType: string;
  folderName: string;
}): Promise<{ fileUrl: string; fileId: string } | null> {
  const webhookUrl = process.env.GDRIVE_WEBHOOK_URL?.trim();
  if (!webhookUrl) return null;

  const secret = process.env.GDRIVE_UPLOAD_SECRET?.trim() || "";

  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    redirect: "follow",
    body: JSON.stringify({
      secret,
      folderName: params.folderName,
      fileName: params.fileName,
      mimeType: params.mimeType || "application/octet-stream",
      base64: params.buffer.toString("base64"),
    }),
  });

  if (!res.ok) {
    throw new Error(`Google Drive upload gagal (HTTP ${res.status})`);
  }

  const data = await res.json();
  if (!data?.ok || !data?.fileUrl) {
    throw new Error(data?.error || "Respon Google Drive tidak valid.");
  }

  return {
    fileUrl: String(data.fileUrl),
    fileId: String(data.fileId || ""),
  };
}
