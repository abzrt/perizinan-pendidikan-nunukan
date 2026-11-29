# SIPEN-NUNUKAN — Aplikasi Perizinan Pendidikan Kabupaten Nunukan

Aplikasi berbasis web *full-stack* untuk penyusunan, verifikasi berjenjang, dan penerbitan **SK Izin Pendirian** serta **SK Izin Operasional** satuan pendidikan jenjang **PAUD, TK, SD, dan SMP (Negeri & Swasta)** di lingkungan **Dinas Pendidikan Kabupaten Nunukan, Kalimantan Utara**.

## Fitur Utama

1. **Split-Screen Live SK Builder (F4 & A4)**
   - Form bertahap 3 langkah di kiri + pratinjau kertas resmi tata naskah dinas (**F4 215×330mm** / **A4 210×297mm**) secara *real-time* di kanan.
2. **16 Matriks Template SK Baku**
   - Otomatis menyesuaikan redaksi *Menimbang*, *Mengingat*, *Memperhatikan*, *Diktum*, *Tembusan*, kode klasifikasi, dan masa berlaku berdasarkan kombinasi: **Izin Pendirian / Izin Operasional** × **PAUD / TK / SD / SMP** × **Negeri / Swasta**.
3. **Master 21 Kecamatan Kabupaten Nunukan & Direktori Sekolah/Yayasan**
   - Pengelolaan satuan pendidikan dan yayasan penyelenggara (Akta Notaris & SK Kemenkumham untuk sekolah Swasta).
4. **Penomoran SK Otomatis & Anti Duplikasi**
   - Format nomor surat tata naskah dinas yang dapat dikustomisasi dari menu Pengaturan.
5. **Workflow Persetujuan Berjenjang (RBAC)**
   - `Draft` → `Menunggu Verifikasi (Kabid)` → `Menunggu Persetujuan (Kadis)` → `Terbit / Aktif`, lengkap dengan catatan revisi & *Audit Trail*.
6. **Cetak Langsung, Simpan PDF, Export Word (.docx), & QR Verifikasi Publik**
   - Setiap SK dilengkapi QR Code unik yang dapat dipindai ke halaman publik `/verifikasi/[kode]`.
7. **Pemantauan Masa Berlaku (Expiry Alert)**
   - Peringatan otomatis untuk SK Izin Operasional yang mendekati habis masa berlaku (≤ 90 hari) beserta fitur 1-klik **Perpanjang SK**.
8. **Portal Pemohon Online & Pelacakan Tiket Publik (`/permohonan` & `/permohonan/lacak`)**
   - Sekolah/Yayasan dapat mengajukan permohonan SK Izin Pendirian maupun Operasional secara daring, mengunggah berkas persyaratan (PDF/JPG/PNG), memperoleh **Kode Registrasi (`REG-NNK-...`)**, melacak progres verifikasi, serta mengunggah berkas perbaikan jika diminta petugas.
   - Pada sisi Dinas Pendidikan (`/permohonan-masuk`), petugas dapat memeriksa lampiran berkas, memberi catatan perbaikan, dan melakukan **Konversi 1-Klik ke Draft SK** langsung ke *Split-Screen SK Builder*.

## Cara Menjalankan Lokal

```bash
npm install
npm run db:setup
npm run dev
```

Buka `http://localhost:3000`.

### Akun Demo (Kata Sandi: `password123`)

| Peran | Email |
| :--- | :--- |
| **Super Admin** | `admin@disdik.nunukankab.go.id` |
| **Operator Bidang** | `operator@disdik.nunukankab.go.id` |
| **Verifikator (Kabid)** | `verifikator@disdik.nunukankab.go.id` |
| **Pimpinan (Kepala Dinas)** | `kadis@disdik.nunukankab.go.id` |
