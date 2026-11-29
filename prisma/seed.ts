import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { KECAMATAN_NUNUKAN } from "../src/lib/constants";
import { buildVariables, formatSkNumber, renderTemplateContent } from "../src/lib/sk-engine";

const prisma = new PrismaClient();

function build16Templates() {
  const jenisList = ["PENDIRIAN", "OPERASIONAL"] as const;
  const jenjangList = [
    { key: "PAUD", label: "Satuan Pendidikan Anak Usia Dini (PAUD)", bidang: "PAUD", kode: "400.3.2" },
    { key: "TK", label: "Taman Kanak-Kanak (TK)", bidang: "PAUD", kode: "400.3.2" },
    { key: "SD", label: "Sekolah Dasar (SD)", bidang: "SD", kode: "400.3.5" },
    { key: "SMP", label: "Sekolah Menengah Pertama (SMP)", bidang: "SMP", kode: "400.3.5" },
  ] as const;
  const statusList = ["NEGERI", "SWASTA"] as const;

  const templates = [];

  for (const jenisSk of jenisList) {
    for (const j of jenjangList) {
      for (const statusSekolah of statusList) {
        const isPaudTk = j.key === "PAUD" || j.key === "TK";
        const isSwasta = statusSekolah === "SWASTA";
        const isPendirian = jenisSk === "PENDIRIAN";

        const titleTemplate = isPendirian
          ? `IZIN PENDIRIAN SATUAN PENDIDIKAN {{jenjang_lengkap}} {{status_sekolah}} {{nama_sekolah}} KECAMATAN {{kecamatan}} KABUPATEN NUNUKAN`
          : `{{tipe_permohonan_label}}IZIN OPERASIONAL PENYELENGGARAAN {{jenjang_lengkap}} {{status_sekolah}} {{nama_sekolah}} KECAMATAN {{kecamatan}} KABUPATEN NUNUKAN`;

        const menimbang: string[] = [
          isPendirian
            ? `bahwa dalam rangka meningkatkan pemerataan akses dan mutu layanan pendidikan jenjang ${j.label} di wilayah Kecamatan {{kecamatan}} Kabupaten Nunukan, perlu diterbitkan Izin Pendirian bagi {{nama_sekolah}};`
            : `bahwa untuk menjamin legalitas penyelenggaraan proses pembelajaran serta tertib administrasi satuan pendidikan jenjang ${j.label} di Kabupaten Nunukan, perlu diberikan Izin Operasional kepada {{nama_sekolah}};`,
          isSwasta
            ? `bahwa {{nama_sekolah}} yang diselenggarakan oleh {{yayasan_nama}} (Akta Notaris {{akta_notaris}}, Pengesahan Kemenkumham {{sk_kemenkumham}}) telah memenuhi persyaratan administratif, teknis, dan kelayakan berdasarkan hasil verifikasi lapangan Tim Teknis Dinas Pendidikan Kabupaten Nunukan;`
            : `bahwa {{nama_sekolah}} sebagai satuan pendidikan berstatus Negeri di bawah naungan Pemerintah Kabupaten Nunukan telah memenuhi persyaratan kelayakan sarana prasarana, pendidik, dan tata kelola sesuai Standar Nasional Pendidikan;`,
          `bahwa berdasarkan pertimbangan sebagaimana dimaksud pada huruf a dan huruf b, perlu menetapkan Keputusan Kepala Dinas Pendidikan Kabupaten Nunukan tentang ${
            isPendirian ? "Izin Pendirian" : "Izin Operasional"
          } {{nama_sekolah}}.`,
        ];

        const mengingat: string[] = [
          "Undang-Undang Nomor 47 Tahun 1999 tentang Pembentukan Kabupaten Nunukan, Kabupaten Malinau, Kabupaten Kutai Barat, Kabupaten Kutai Timur, dan Kota Bontang;",
          "Undang-Undang Nomor 20 Tahun 2003 tentang Sistem Pendidikan Nasional;",
          "Undang-Undang Nomor 23 Tahun 2014 tentang Pemerintahan Daerah sebagaimana telah beberapa kali diubah terakhir dengan Undang-Undang Nomor 6 Tahun 2023;",
          "Peraturan Pemerintah Nomor 17 Tahun 2010 tentang Pengelolaan dan Penyelenggaraan Pendidikan sebagaimana telah diubah dengan Peraturan Pemerintah Nomor 66 Tahun 2010;",
          "Peraturan Pemerintah Nomor 57 Tahun 2021 tentang Standar Nasional Pendidikan sebagaimana telah diubah dengan Peraturan Pemerintah Nomor 4 Tahun 2022;",
          isPaudTk
            ? "Peraturan Menteri Pendidikan dan Kebudayaan Nomor 84 Tahun 2014 tentang Pendirian Satuan Pendidikan Anak Usia Dini;"
            : "Peraturan Menteri Pendidikan dan Kebudayaan Nomor 36 Tahun 2014 tentang Pedoman Pendirian, Perubahan, dan Penutupan Satuan Pendidikan Dasar dan Menengah;",
          "Peraturan Menteri Pendidikan, Kebudayaan, Riset, dan Teknologi Nomor 32 Tahun 2022 tentang Standar Teknis Pelayanan Minimal Pendidikan;",
          "Peraturan Daerah Kabupaten Nunukan tentang Penyelenggaraan Pendidikan di Kabupaten Nunukan;",
          "Peraturan Bupati Nunukan tentang Kedudukan, Susunan Organisasi, Tugas dan Fungsi serta Tata Kerja Dinas Pendidikan Kabupaten Nunukan.",
        ];

        const diktum = [
          {
            label: "KESATU",
            text: isPendirian
              ? `Memberikan Izin Pendirian Satuan Pendidikan kepada {{nama_sekolah}} berstatus {{status_sekolah}} dengan identitas satuan pendidikan sebagai berikut:`
              : `Memberikan {{tipe_permohonan_label}}Izin Operasional Penyelenggaraan Satuan Pendidikan kepada {{nama_sekolah}} berstatus {{status_sekolah}} dengan identitas sebagai berikut:`,
          },
          {
            label: "KEDUA",
            text: isPendirian
              ? `Izin Pendirian sebagaimana dimaksud pada Diktum KESATU berlaku sejak tanggal ditetapkan dan wajib ditindaklanjuti dengan pemenuhan standar penyelenggaraan serta pelaporan data pokok pendidikan (Dapodik) Kabupaten Nunukan.`
              : `Izin Operasional sebagaimana dimaksud pada Diktum KESATU berlaku {{masa_berlaku_teks}}.`,
          },
          {
            label: "KETIGA",
            text: isSwasta
              ? `Penyelenggara ({{yayasan_nama}}) dan Kepala Satuan Pendidikan wajib mematuhi ketentuan peraturan perundang-undangan di bidang pendidikan, melaksanakan pemutakhiran data Dapodik secara berkala, serta melaporkan perkembangan penyelenggaraan pendidikan kepada Dinas Pendidikan Kabupaten Nunukan.`
              : `Kepala Satuan Pendidikan wajib melaksanakan pengelolaan pembelajaran sesuai Standar Nasional Pendidikan, melakukan pemutakhiran data Dapodik secara berkala, serta melaporkan perkembangan penyelenggaraan pendidikan kepada Dinas Pendidikan Kabupaten Nunukan.`,
          },
          {
            label: "KEEMPAT",
            text: `Keputusan ini mulai berlaku pada tanggal ditetapkan, dengan ketentuan apabila di kemudian hari ternyata terdapat kekeliruan dalam penetapannya atau satuan pendidikan tidak lagi memenuhi persyaratan, akan dilakukan perbaikan atau pencabutan sebagaimana mestinya.`,
          },
        ];

        const tembusan: string[] = [
          "Bupati Nunukan di Nunukan (sebagai laporan);",
          "Sekretaris Daerah Kabupaten Nunukan di Nunukan;",
          "Kepala Dinas Penanaman Modal dan PTSP Kabupaten Nunukan;",
          isPaudTk
            ? "Kepala Bidang Pembinaan PAUD dan PNF Dinas Pendidikan Kabupaten Nunukan;"
            : "Kepala Bidang Pembinaan Pendidikan Dasar Dinas Pendidikan Kabupaten Nunukan;",
          `Koordinator Pengawas / Penilik Kecamatan {{kecamatan}};`,
          ...(isSwasta ? ["Ketua {{yayasan_nama}} di tempat;"] : []),
          "Arsip.",
        ];

        const validityYears = !isPendirian && isSwasta ? (isPaudTk ? 3 : 5) : 0;

        templates.push({
          jenisSk,
          jenjang: j.key,
          statusSekolah,
          titleTemplate,
          classificationCode: j.kode,
          bidangCode: j.bidang,
          validityYears,
          menimbangJson: JSON.stringify(menimbang),
          mengingatJson: JSON.stringify(mengingat),
          diktumJson: JSON.stringify(diktum),
          tembusanJson: JSON.stringify(tembusan),
        });
      }
    }
  }

  return templates;
}

async function main() {
  console.log("Seeding database SIPEN-NUNUKAN...");

  // 1. App Setting
  const setting = await prisma.appSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      kopLine1: "PEMERINTAH KABUPATEN NUNUKAN",
      kopLine2: "DINAS PENDIDIKAN",
      kopAddress: "Jalan Ujang Dewa Sedadap, Kecamatan Nunukan Selatan, Kabupaten Nunukan, Kalimantan Utara 77482",
      kopContact: "Telp. (0556) 21034  |  Pos-el: disdik@nunukankab.go.id  |  Laman: disdik.nunukankab.go.id",
      logoUrl: "/assets/logo-nunukan.png",
      defaultPaperSize: "F4",
      numberFormatPattern: "{kode}/{urut}/Disdik-{bidang}/{romawi}/{tahun}",
      cityName: "Nunukan",
    },
  });

  // 2. 21 Kecamatan Kabupaten Nunukan
  const districtMap = new Map<string, number>();
  for (const kec of KECAMATAN_NUNUKAN) {
    const rec = await prisma.district.upsert({
      where: { code: kec.code },
      update: { name: kec.name },
      create: { code: kec.code, name: kec.name },
    });
    districtMap.set(kec.name, rec.id);
  }

  // 3. Users (password: password123)
  const passwordHash = await bcrypt.hash("password123", 10);
  const demoUsers = [
    {
      email: "admin@disdik.nunukankab.go.id",
      name: "H. Ahmad Syarifuddin, S.Pd., M.M.",
      nip: "197804122005021003",
      role: "SUPER_ADMIN",
      scopeJenjang: "ALL",
    },
    {
      email: "operator@disdik.nunukankab.go.id",
      name: "Rina Lestari, S.Kom.",
      nip: "199208152019032011",
      role: "OPERATOR",
      scopeJenjang: "ALL",
    },
    {
      email: "verifikator@disdik.nunukankab.go.id",
      name: "Drs. Hendra Gunawan, M.Pd.",
      nip: "197411032001121002",
      role: "VERIFIKATOR",
      scopeJenjang: "ALL",
    },
    {
      email: "kadis@disdik.nunukankab.go.id",
      name: "Akhmad, S.IP., M.Si.",
      nip: "197106201998031005",
      role: "PIMPINAN",
      scopeJenjang: "ALL",
    },
  ];

  const userRecords = [];
  for (const u of demoUsers) {
    const rec = await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { ...u, passwordHash },
    });
    userRecords.push(rec);
  }
  const [adminUser, operatorUser, verifikatorUser, kadisUser] = userRecords;

  // 4. Signatories
  let kadisSig = await prisma.signatory.findFirst({
    where: { nip: "19710620 199803 1 005" },
  });
  if (!kadisSig) {
    kadisSig = await prisma.signatory.create({
      data: {
        name: "AKHMAD, S.IP., M.Si.",
        nip: "19710620 199803 1 005",
        pangkatGolongan: "Pembina Utama Muda (IV/c)",
        jabatan: "Kepala Dinas Pendidikan Kabupaten Nunukan",
        isDefault: true,
        isActive: true,
      },
    });
  }

  const sekdisSig = await prisma.signatory.findFirst({
    where: { nip: "19750914 200212 1 004" },
  });
  if (!sekdisSig) {
    await prisma.signatory.create({
      data: {
        name: "TUWO, S.Pd., M.Pd.",
        nip: "19750914 200212 1 004",
        pangkatGolongan: "Pembina Tingkat I (IV/b)",
        jabatan: "Plt. Kepala Dinas Pendidikan Kabupaten Nunukan",
        isDefault: false,
        isActive: true,
      },
    });
  }

  // 5. 16 SK Templates
  const templatesData = build16Templates();
  const templateMap = new Map<string, Awaited<ReturnType<typeof prisma.skTemplate.upsert>>>();
  for (const t of templatesData) {
    const rec = await prisma.skTemplate.upsert({
      where: {
        jenisSk_jenjang_statusSekolah: {
          jenisSk: t.jenisSk,
          jenjang: t.jenjang,
          statusSekolah: t.statusSekolah,
        },
      },
      update: {},
      create: t,
    });
    templateMap.set(`${t.jenisSk}_${t.jenjang}_${t.statusSekolah}`, rec);
  }

  // 6. Seed Sample Foundations & Schools only if empty
  const existingSchools = await prisma.school.count();
  if (existingSchools === 0) {
    const yayasanCahaya = await prisma.foundation.create({
      data: {
        name: "Yayasan Cahaya Perbatasan Nunukan",
        aktaNotarisNo: "14",
        aktaNotarisDate: "2018-05-12",
        notarisName: "H. Muhammad Idrus, S.H., M.Kn.",
        skKemenkumhamNo: "AHU-0008412.AH.01.04.Tahun 2018",
        skKemenkumhamDate: "2018-06-04",
        ketuaName: "Hj. Nurhayati, S.Pd.",
        phone: "081254001122",
        address: "Jl. TVRI RT 06, Nunukan Timur, Kec. Nunukan",
      },
    });

    const yayasanAlIkhlas = await prisma.foundation.create({
      data: {
        name: "Yayasan Pendidikan Islam Al-Ikhlas Sebatik",
        aktaNotarisNo: "08",
        aktaNotarisDate: "2019-09-20",
        notarisName: "Dewi Sartika, S.H., M.Kn.",
        skKemenkumhamNo: "AHU-0014291.AH.01.04.Tahun 2019",
        skKemenkumhamDate: "2019-10-08",
        ketuaName: "Ust. H. Abdul Rahman, Lc.",
        phone: "081347882211",
        address: "Jl. Jenderal Sudirman, Desa Sungai Nyamuk, Kec. Sebatik Timur",
      },
    });

    const yayasanHarapan = await prisma.foundation.create({
      data: {
        name: "Yayasan Harapan Bunda Kalimantan Utara",
        aktaNotarisNo: "27",
        aktaNotarisDate: "2020-02-14",
        notarisName: "Andi Baso, S.H., M.Kn.",
        skKemenkumhamNo: "AHU-0004910.AH.01.04.Tahun 2020",
        skKemenkumhamDate: "2020-03-02",
        ketuaName: "Yohanes Liling, S.Th.",
        phone: "085246771190",
        address: "Jl. Poros Krayan, Desa Long Bawan, Kec. Krayan",
      },
    });

    const s1 = await prisma.school.create({
      data: {
        npsn: "69984102",
        name: "KB Cahaya Bintang Nunukan",
        jenjang: "PAUD",
        subJenjang: "KB",
        statusSekolah: "SWASTA",
        foundationId: yayasanCahaya.id,
        districtId: districtMap.get("Nunukan")!,
        village: "Nunukan Timur",
        address: "Jl. TVRI Gang Melati No. 12 RT 06",
        principalName: "Siti Rahmawati, S.Pd.AUD",
        phone: "081254001123",
        email: "kbcahayabintang@gmail.com",
      },
      include: { district: true, foundation: true },
    });

    const s2 = await prisma.school.create({
      data: {
        npsn: "69971250",
        name: "TK Islam Terpadu Al-Ikhlas Sebatik",
        jenjang: "TK",
        subJenjang: "TK",
        statusSekolah: "SWASTA",
        foundationId: yayasanAlIkhlas.id,
        districtId: districtMap.get("Sebatik Timur")!,
        village: "Sungai Nyamuk",
        address: "Jl. Jenderal Sudirman No. 45",
        principalName: "Marwah, S.Pd.",
        phone: "081347882215",
        email: "tkitalikhlas.sebatik@gmail.com",
      },
      include: { district: true, foundation: true },
    });

    const s3 = await prisma.school.create({
      data: {
        npsn: "30402819",
        name: "SD Negeri 004 Nunukan Selatan",
        jenjang: "SD",
        subJenjang: "SD",
        statusSekolah: "NEGERI",
        districtId: districtMap.get("Nunukan Selatan")!,
        village: "Sedadap",
        address: "Jl. Ujang Dewa KM 3",
        principalName: "H. Syamsuddin, S.Pd.SD",
        phone: "081255331099",
        email: "sdn004nunsel@nunukankab.go.id",
      },
      include: { district: true, foundation: true },
    });

    const s4 = await prisma.school.create({
      data: {
        npsn: "69990315",
        name: "SD Swasta Harapan Bangsa Krayan",
        jenjang: "SD",
        subJenjang: "SD",
        statusSekolah: "SWASTA",
        foundationId: yayasanHarapan.id,
        districtId: districtMap.get("Krayan")!,
        village: "Long Bawan",
        address: "Jl. Poros Long Bawan RT 02",
        principalName: "Lukas Aran, S.Pd.",
        phone: "085246771195",
        email: "sdsharapan.krayan@gmail.com",
      },
      include: { district: true, foundation: true },
    });

    const s5 = await prisma.school.create({
      data: {
        npsn: "30405110",
        name: "SMP Negeri 2 Tulin Onsoi",
        jenjang: "SMP",
        subJenjang: "SMP",
        statusSekolah: "NEGERI",
        districtId: districtMap.get("Tulin Onsoi")!,
        village: "Sanur",
        address: "Jl. Trans Kalimantan Desa Sanur",
        principalName: "Drs. M. Ridwan",
        phone: "081350112288",
        email: "smpn2tulinonsoi@nunukankab.go.id",
      },
      include: { district: true, foundation: true },
    });

    const s6 = await prisma.school.create({
      data: {
        npsn: "70011284",
        name: "SMP Islam Terpadu Al-Ikhlas Sebatik",
        jenjang: "SMP",
        subJenjang: "SMP",
        statusSekolah: "SWASTA",
        foundationId: yayasanAlIkhlas.id,
        districtId: districtMap.get("Sebatik Timur")!,
        village: "Sungai Nyamuk",
        address: "Jl. Bhayangkara RT 04",
        principalName: "Muhammad Faisal, S.Pd.I., M.Pd.",
        phone: "081347882299",
        email: "smpitalikhlas@gmail.com",
      },
      include: { district: true, foundation: true },
    });

    // 7. Seed 5 Sample SK Documents
    const now = new Date();
    const in42Days = new Date(now.getTime() + 42 * 24 * 60 * 60 * 1000);
    const threeYearsAgoPlus42 = new Date(in42Days);
    threeYearsAgoPlus42.setFullYear(threeYearsAgoPlus42.getFullYear() - 3);

    const sampleDocs = [
      {
        school: s1,
        jenisSk: "OPERASIONAL",
        tipePermohonan: "BARU",
        seq: 1,
        issuedDate: threeYearsAgoPlus42,
        validFrom: threeYearsAgoPlus42,
        validUntil: in42Days, // Akan habis masa berlaku dalam 42 hari!
        suratPermohonanNo: "012/YCPN/XI/2023",
        suratPermohonanDate: "2023-11-10",
        beritaAcaraNo: "BA-041/TIM-PAUD/2023",
        beritaAcaraDate: "2023-11-28",
        workflowStatus: "TERBIT",
        verificationCode: "NNK-2026-PAUD001A",
      },
      {
        school: s2,
        jenisSk: "OPERASIONAL",
        tipePermohonan: "PERPANJANGAN",
        seq: 2,
        issuedDate: new Date("2026-08-18"),
        validFrom: new Date("2026-08-18"),
        validUntil: new Date("2029-08-18"),
        suratPermohonanNo: "028/YPI-AS/VIII/2026",
        suratPermohonanDate: "2026-07-22",
        beritaAcaraNo: "BA-019/TIM-PAUD/2026",
        beritaAcaraDate: "2026-08-05",
        workflowStatus: "TERBIT",
        verificationCode: "NNK-2026-TK002B",
      },
      {
        school: s3,
        jenisSk: "PENDIRIAN",
        tipePermohonan: "BARU",
        seq: 3,
        issuedDate: new Date("2026-06-10"),
        validFrom: new Date("2026-06-10"),
        validUntil: null,
        suratPermohonanNo: "420/102/SDN004/2026",
        suratPermohonanDate: "2026-05-15",
        beritaAcaraNo: "BA-011/TIM-SD/2026",
        beritaAcaraDate: "2026-05-29",
        workflowStatus: "TERBIT",
        verificationCode: "NNK-2026-SD003C",
      },
      {
        school: s4,
        jenisSk: "OPERASIONAL",
        tipePermohonan: "BARU",
        seq: 4,
        issuedDate: new Date("2026-11-20"),
        validFrom: new Date("2026-11-20"),
        validUntil: new Date("2031-11-20"),
        suratPermohonanNo: "009/YHB-KU/X/2026",
        suratPermohonanDate: "2026-10-18",
        beritaAcaraNo: "BA-033/TIM-SD/2026",
        beritaAcaraDate: "2026-11-08",
        workflowStatus: "PERSETUJUAN",
        verificationCode: "NNK-2026-SD004D",
      },
      {
        school: s6,
        jenisSk: "PENDIRIAN",
        tipePermohonan: "BARU",
        seq: 5,
        issuedDate: new Date("2026-11-26"),
        validFrom: new Date("2026-11-26"),
        validUntil: null,
        suratPermohonanNo: "044/YPI-AS/XI/2026",
        suratPermohonanDate: "2026-11-04",
        beritaAcaraNo: "BA-045/TIM-SMP/2026",
        beritaAcaraDate: "2026-11-19",
        workflowStatus: "VERIFIKASI",
        verificationCode: "NNK-2026-SMP005E",
      },
    ];

    for (const item of sampleDocs) {
      const tpl = templateMap.get(`${item.jenisSk}_${item.school.jenjang}_${item.school.statusSekolah}`)!;
      const vars = buildVariables({
        school: item.school,
        jenisSk: item.jenisSk,
        tipePermohonan: item.tipePermohonan,
        validFrom: item.validFrom,
        validUntil: item.validUntil,
        validityYears: tpl.validityYears,
        suratPermohonanNo: item.suratPermohonanNo,
        suratPermohonanDate: item.suratPermohonanDate,
        beritaAcaraNo: item.beritaAcaraNo,
        beritaAcaraDate: item.beritaAcaraDate,
      });

      const rendered = renderTemplateContent({
        titleTemplate: tpl.titleTemplate,
        menimbang: JSON.parse(tpl.menimbangJson),
        mengingat: JSON.parse(tpl.mengingatJson),
        diktum: JSON.parse(tpl.diktumJson),
        tembusan: JSON.parse(tpl.tembusanJson),
        vars,
      });

      const skNumber = formatSkNumber({
        pattern: setting.numberFormatPattern,
        classificationCode: tpl.classificationCode,
        bidangCode: tpl.bidangCode,
        sequenceNumber: item.seq,
        issuedDate: item.issuedDate,
      });

      const doc = await prisma.skDocument.create({
        data: {
          schoolId: item.school.id,
          templateId: tpl.id,
          signatoryId: kadisSig.id,
          jenisSk: item.jenisSk,
          tipePermohonan: item.tipePermohonan,
          skNumber,
          sequenceNumber: item.seq,
          sequenceYear: item.issuedDate.getFullYear(),
          verificationCode: item.verificationCode,
          tentang: rendered.tentang,
          issuedDate: item.issuedDate,
          validFrom: item.validFrom,
          validUntil: item.validUntil,
          suratPermohonanNo: item.suratPermohonanNo,
          suratPermohonanDate: item.suratPermohonanDate,
          beritaAcaraNo: item.beritaAcaraNo,
          beritaAcaraDate: item.beritaAcaraDate,
          menimbangJson: JSON.stringify(rendered.menimbang),
          mengingatJson: JSON.stringify(rendered.mengingat),
          memperhatikanJson: JSON.stringify(rendered.memperhatikan),
          diktumJson: JSON.stringify(rendered.diktum),
          tembusanJson: JSON.stringify(rendered.tembusan),
          paperSize: "F4",
          workflowStatus: item.workflowStatus,
          createdById: operatorUser.id,
          verifiedById: ["PERSETUJUAN", "TERBIT"].includes(item.workflowStatus) ? verifikatorUser.id : null,
          approvedById: item.workflowStatus === "TERBIT" ? kadisUser.id : null,
        },
      });

      await prisma.skAuditLog.create({
        data: {
          skDocumentId: doc.id,
          actorId: adminUser.id,
          actorName: operatorUser.name,
          action: "CREATED",
          notes: `Draft ${item.jenisSk} dibuat untuk ${item.school.name}`,
        },
      });

      if (item.workflowStatus === "TERBIT") {
        await prisma.skAuditLog.create({
          data: {
            skDocumentId: doc.id,
            actorId: kadisUser.id,
            actorName: kadisUser.name,
            action: "APPROVED",
            notes: `SK resmi diterbitkan dengan nomor ${skNumber}`,
          },
        });
      }
    }
  }

  // 8. Seed Sample Online Permit Applications if empty
  const existingApps = await prisma.permitApplication.count();
  if (existingApps === 0) {
    await prisma.permitApplication.create({
      data: {
        trackingCode: "REG-NNK-2026-84102A",
        jenisSk: "PENDIRIAN",
        tipePermohonan: "BARU",
        jenjang: "TK",
        subJenjang: "TK",
        statusSekolah: "SWASTA",
        applicantName: "Siti Aminah, S.Pd.",
        applicantPosition: "Ketua Yayasan",
        applicantPhone: "081254889910",
        applicantEmail: "tkmutiarasebatik@gmail.com",
        schoolName: "TK Mutiara Perbatasan Sebatik",
        npsn: "",
        principalName: "Nurul Huda, S.Pd.AUD",
        districtId: districtMap.get("Sebatik Utara")!,
        village: "Seberang",
        address: "Jl. Trans Sebatik RT 03 Desa Seberang",
        foundationName: "Yayasan Mutiara Perbatasan Kaltara",
        aktaNotarisNo: "19",
        aktaNotarisDate: "2024-03-15",
        notarisName: "H. Muhammad Idrus, S.H., M.Kn.",
        skKemenkumhamNo: "AHU-0006214.AH.01.04.Tahun 2024",
        skKemenkumhamDate: "2024-04-02",
        ketuaYayasan: "Siti Aminah, S.Pd.",
        suratPermohonanNo: "005/YMPK/XI/2026",
        suratPermohonanDate: "2026-11-24",
        notes: "Mohon izin pendirian TK baru untuk melayani warga Desa Seberang, Kec. Sebatik Utara.",
        status: "DIAJUKAN",
      },
    });

    await prisma.permitApplication.create({
      data: {
        trackingCode: "REG-NNK-2026-73915B",
        jenisSk: "OPERASIONAL",
        tipePermohonan: "PERPANJANGAN",
        jenjang: "PAUD",
        subJenjang: "KB",
        statusSekolah: "SWASTA",
        applicantName: "Hj. Nurhayati, S.Pd.",
        applicantPosition: "Ketua Yayasan",
        applicantPhone: "081254001122",
        applicantEmail: "kbcahayabintang@gmail.com",
        schoolName: "KB Cahaya Bintang Nunukan",
        npsn: "69984102",
        principalName: "Siti Rahmawati, S.Pd.AUD",
        districtId: districtMap.get("Nunukan")!,
        village: "Nunukan Timur",
        address: "Jl. TVRI Gang Melati No. 12 RT 06",
        foundationName: "Yayasan Cahaya Perbatasan Nunukan",
        aktaNotarisNo: "14",
        aktaNotarisDate: "2018-05-12",
        notarisName: "H. Muhammad Idrus, S.H., M.Kn.",
        skKemenkumhamNo: "AHU-0008412.AH.01.04.Tahun 2018",
        skKemenkumhamDate: "2018-06-04",
        ketuaYayasan: "Hj. Nurhayati, S.Pd.",
        suratPermohonanNo: "031/YCPN/XI/2026",
        suratPermohonanDate: "2026-11-25",
        notes: "Perpanjangan SK Izin Operasional yang akan berakhir Januari 2027.",
        status: "PERBAIKAN",
        adminNotes: "Mohon unggah foto terbaru papan nama sekolah dan lampiran data peserta didik semester berjalan.",
      },
    });
  }

  console.log("Seed SIPEN-NUNUKAN selesai!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
