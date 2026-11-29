/**
 * SIPEN-NUNUKAN — Google Drive Upload Bridge (Apps Script Web App)
 * Pasang di https://script.google.com menggunakan akun k2spizindisdik@gmail.com
 */

const PARENT_FOLDER_ID = "GANTI_DENGAN_FOLDER_ID_GOOGLE_DRIVE_ANDA";
const UPLOAD_SECRET = "sipen-nunukan-gdrive-2026";

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);

    if (UPLOAD_SECRET && body.secret !== UPLOAD_SECRET) {
      return ContentService.createTextOutput(
        JSON.stringify({ ok: false, error: "Unauthorized secret" })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    const parentFolder = DriveApp.getFolderById(PARENT_FOLDER_ID);
    const folderName = (body.folderName || "Permohonan_Lainnya").substring(0, 100);

    // Cari atau buat sub-folder per tiket + nama sekolah
    const existingFolders = parentFolder.getFoldersByName(folderName);
    const targetFolder = existingFolders.hasNext()
      ? existingFolders.next()
      : parentFolder.createFolder(folderName);

    const bytes = Utilities.base64Decode(body.base64);
    const blob = Utilities.newBlob(
      bytes,
      body.mimeType || "application/pdf",
      body.fileName || "berkas.pdf"
    );

    const file = targetFolder.createFile(blob);
    // Agar petugas Dinas dapat langsung klik & melihat berkas dari aplikasi SIPEN
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

    return ContentService.createTextOutput(
      JSON.stringify({
        ok: true,
        fileId: file.getId(),
        fileUrl: file.getUrl(),
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
