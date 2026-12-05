"use client";

import { useEffect, useState } from "react";
import {
  Save,
  Plus,
  Trash2,
  FileCode2,
  UserCheck,
  Building,
  CheckCircle2,
} from "lucide-react";
import { DiktumItem, safeJsonParse } from "@/lib/constants";
import {
  JenjangBadge,
  JenisSkBadge,
  StatusSekolahBadge,
} from "@/components/StatusBadge";

interface AppSetting {
  kopLine1: string;
  kopLine2: string;
  kopAddress: string;
  kopContact: string;
  defaultPaperSize: string;
  numberFormatPattern: string;
  cityName: string;
}

interface Signatory {
  id: string;
  name: string;
  nip: string;
  pangkatGolongan: string;
  jabatan: string;
  isDefault: boolean;
}

interface SkTemplate {
  id: string;
  jenisSk: string;
  jenjang: string;
  statusSekolah: string;
  titleTemplate: string;
  classificationCode: string;
  bidangCode: string;
  validityYears: number;
  menimbangJson: string;
  mengingatJson: string;
  diktumJson: string;
  tembusanJson: string;
}

export default function PengaturanPage() {
  const [tab, setTab] = useState<"kop" | "pejabat" | "template">("kop");
  const [setting, setSetting] = useState<AppSetting>({
    kopLine1: "PEMERINTAH KABUPATEN NUNUKAN",
    kopLine2: "DINAS PENDIDIKAN",
    kopAddress: "",
    kopContact: "",
    defaultPaperSize: "F4",
    numberFormatPattern: "{kode}/{urut}/Disdik-{bidang}/{romawi}/{tahun}",
    cityName: "Nunukan",
  });
  const [signatories, setSignatories] = useState<Signatory[]>([]);
  const [templates, setTemplates] = useState<SkTemplate[]>([]);
  const [selectedTplId, setSelectedTplId] = useState<string>("");

  const [tplForm, setTplForm] = useState({
    titleTemplate: "",
    classificationCode: "",
    bidangCode: "",
    validityYears: 0,
    menimbangText: "",
    mengingatText: "",
    diktum: [] as DiktumItem[],
    tembusanText: "",
  });

  const [newSig, setNewSig] = useState({
    name: "",
    nip: "",
    pangkatGolongan: "",
    jabatan: "",
    isDefault: false,
  });

  const [toast, setToast] = useState("");

  async function load() {
    const res = await fetch("/api/master/bootstrap");
    const d = await res.json();
    if (d.setting) setSetting(d.setting);
    setSignatories(d.signatories || []);
    setTemplates(d.templates || []);
    if (d.templates?.length && !selectedTplId) {
      selectTemplate(d.templates[0]);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function selectTemplate(t: SkTemplate) {
    setSelectedTplId(t.id);
    setTplForm({
      titleTemplate: t.titleTemplate,
      classificationCode: t.classificationCode,
      bidangCode: t.bidangCode,
      validityYears: t.validityYears,
      menimbangText: safeJsonParse<string[]>(t.menimbangJson, []).join("\n"),
      mengingatText: safeJsonParse<string[]>(t.mengingatJson, []).join("\n"),
      diktum: safeJsonParse<DiktumItem[]>(t.diktumJson, []),
      tembusanText: safeJsonParse<string[]>(t.tembusanJson, []).join("\n"),
    });
  }

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  async function saveKop(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/master/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(setting),
    });
    if (res.ok) showToast("Pengaturan Kop Surat & Penomoran berhasil disimpan.");
  }

  async function addSignatory(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/master/signatories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newSig),
    });
    if (res.ok) {
      setNewSig({ name: "", nip: "", pangkatGolongan: "", jabatan: "", isDefault: false });
      showToast("Pejabat penandatangan ditambahkan.");
      load();
    }
  }

  async function setDefaultSig(s: Signatory) {
    await fetch(`/api/master/signatories/${s.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...s, isDefault: true }),
    });
    showToast(`${s.name} ditetapkan sebagai penandatangan utama.`);
    load();
  }

  async function deleteSig(id: string) {
    if (!confirm("Hapus / nonaktifkan pejabat ini?")) return;
    await fetch(`/api/master/signatories/${id}`, { method: "DELETE" });
    load();
  }

  async function saveTemplate(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTplId) return;
    const res = await fetch(`/api/master/templates/${selectedTplId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        titleTemplate: tplForm.titleTemplate,
        classificationCode: tplForm.classificationCode,
        bidangCode: tplForm.bidangCode,
        validityYears: Number(tplForm.validityYears),
        menimbang: tplForm.menimbangText
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean),
        mengingat: tplForm.mengingatText
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean),
        diktum: tplForm.diktum,
        tembusan: tplForm.tembusanText
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean),
      }),
    });
    if (res.ok) {
      showToast("Template SK berhasil diperbarui.");
      load();
    }
  }

  return (
    <div className="w-full px-5 sm:px-8 lg:px-10 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Pengaturan Instansi & Master 16 Template SK
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Atur Kop Surat Dinas Pendidikan Kab. Nunukan, format penomoran, pejabat
          penandatangan, serta dasar hukum per jenjang & status sekolah.
        </p>
      </div>

      {toast && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-bold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          {toast}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200">
        {[
          { key: "kop", label: "Kop Surat & Penomoran", icon: Building },
          { key: "pejabat", label: "Pejabat Penandatangan", icon: UserCheck },
          { key: "template", label: "16 Matriks Template SK", icon: FileCode2 },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key as "kop" | "pejabat" | "template")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition cursor-pointer ${
                tab === t.key
                  ? "border-[#111315] text-[#111315]"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: KOP SURAT */}
      {tab === "kop" && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            onSubmit={saveKop}
            className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs"
          >
            <h2 className="text-sm font-extrabold text-slate-900">
              Identitas Kop Surat & Penomoran Baku
            </h2>
            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Baris Kop 1 (Pemda)
                </label>
                <input
                  value={setting.kopLine1}
                  onChange={(e) => setSetting({ ...setting, kopLine1: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Baris Kop 2 (OPD / Dinas)
                </label>
                <input
                  value={setting.kopLine2}
                  onChange={(e) => setSetting({ ...setting, kopLine2: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Alamat Lengkap Kantor
                </label>
                <input
                  value={setting.kopAddress}
                  onChange={(e) => setSetting({ ...setting, kopAddress: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Kontak (Telepon, Pos-el, Laman)
                </label>
                <input
                  value={setting.kopContact}
                  onChange={(e) => setSetting({ ...setting, kopContact: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Kota Penetapan SK
                </label>
                <input
                  value={setting.cityName}
                  onChange={(e) => setSetting({ ...setting, cityName: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Ukuran Kertas Default
                </label>
                <select
                  value={setting.defaultPaperSize}
                  onChange={(e) =>
                    setSetting({ ...setting, defaultPaperSize: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="F4">F4 / Folio (215 × 330 mm)</option>
                  <option value="A4">A4 (210 × 297 mm)</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Pola Penomoran SK Otomatis
                </label>
                <input
                  value={setting.numberFormatPattern}
                  onChange={(e) =>
                    setSetting({ ...setting, numberFormatPattern: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Variabel tersedia: <code>{"{kode}"}</code>, <code>{"{urut}"}</code>,{" "}
                  <code>{"{bidang}"}</code>, <code>{"{romawi}"}</code>,{" "}
                  <code>{"{tahun}"}</code>
                </p>
              </div>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#111315] hover:bg-[#272A30] text-white text-xs font-bold px-5 py-2.5 cursor-pointer"
            >
              <Save className="h-4 w-4 text-amber-400" />
              Simpan Pengaturan Kop
            </button>
          </form>

          {/* Live Kop Preview */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="text-xs font-bold text-slate-500 uppercase mb-3">
              Pratinjau Kop Surat Resmi
            </div>
            <div className="border border-slate-300 rounded-xl p-5 bg-white font-serif text-black">
              <div className="flex items-center gap-3 border-b-[3px] border-double border-black pb-2.5">
                <img
                  src="/assets/logo-nunukan.png"
                  alt="Logo"
                  className="h-14 w-auto shrink-0"
                />
                <div className="flex-1 text-center">
                  <div className="text-sm font-bold uppercase leading-tight">
                    {setting.kopLine1}
                  </div>
                  <div className="text-base font-bold uppercase leading-tight">
                    {setting.kopLine2}
                  </div>
                  <div className="text-[10px] leading-snug mt-1">{setting.kopAddress}</div>
                  <div className="text-[9.5px] leading-snug">{setting.kopContact}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PEJABAT */}
      {tab === "pejabat" && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            {signatories.map((s) => (
              <div
                key={s.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-4 shadow-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm text-slate-900">{s.name}</span>
                    {s.isDefault && (
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold px-2 py-0.5">
                        Utama
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">{s.jabatan}</div>
                  <div className="text-xs text-slate-500">
                    {s.pangkatGolongan} • NIP. {s.nip}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {!s.isDefault && (
                    <button
                      onClick={() => setDefaultSig(s)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Jadikan Utama
                    </button>
                  )}
                  <button
                    onClick={() => deleteSig(s.id)}
                    className="rounded-lg border border-rose-200 p-1.5 text-rose-700 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={addSignatory}
            className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs h-fit"
          >
            <h3 className="text-sm font-extrabold text-slate-900">
              Tambah Pejabat Penandatangan
            </h3>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nama Lengkap & Gelar *
              </label>
              <input
                required
                value={newSig.name}
                onChange={(e) => setNewSig({ ...newSig, name: e.target.value })}
                placeholder="Contoh: AKHMAD, S.IP., M.Si."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">NIP *</label>
              <input
                required
                value={newSig.nip}
                onChange={(e) => setNewSig({ ...newSig, nip: e.target.value })}
                placeholder="19710620 199803 1 005"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Pangkat / Golongan *
              </label>
              <input
                required
                value={newSig.pangkatGolongan}
                onChange={(e) =>
                  setNewSig({ ...newSig, pangkatGolongan: e.target.value })
                }
                placeholder="Pembina Utama Muda (IV/c)"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Jabatan *</label>
              <input
                required
                value={newSig.jabatan}
                onChange={(e) => setNewSig({ ...newSig, jabatan: e.target.value })}
                placeholder="Kepala Dinas Pendidikan Kabupaten Nunukan"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={newSig.isDefault}
                onChange={(e) => setNewSig({ ...newSig, isDefault: e.target.checked })}
              />
              Jadikan penandatangan default
            </label>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#111315] hover:bg-[#272A30] text-white text-xs font-bold py-2.5 cursor-pointer"
            >
              <Plus className="h-4 w-4 text-amber-400" />
              Tambah Pejabat
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: 16 TEMPLATE MATRIX */}
      {tab === "template" && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Matrix Selector */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-2 max-h-[75vh] overflow-y-auto">
            <div className="text-xs font-extrabold uppercase text-slate-500 px-1 mb-2">
              Pilih Kombinasi Template ({templates.length})
            </div>
            {templates.map((t) => {
              const active = t.id === selectedTplId;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => selectTemplate(t)}
                  className={`w-full text-left rounded-xl border p-3 transition cursor-pointer ${
                    active
                      ? "border-[#111315] bg-blue-50/70 ring-1 ring-[#111315]"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <JenisSkBadge jenis={t.jenisSk} />
                    <JenjangBadge jenjang={t.jenjang} />
                    <StatusSekolahBadge status={t.statusSekolah} />
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1.5 font-mono">
                    Kode: {t.classificationCode} • Bidang: {t.bidangCode} • Berlaku:{" "}
                    {t.validityYears > 0 ? `${t.validityYears} Thn` : "Tetap"}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Template Editor */}
          <form
            onSubmit={saveTemplate}
            className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900">
                Editor Redaksi Baku Template
              </h3>
              <span className="text-[11px] text-slate-500">
                Mendukung variabel <code>{"{{nama_sekolah}}"}</code>,{" "}
                <code>{"{{kecamatan}}"}</code>, <code>{"{{yayasan_nama}}"}</code>
              </span>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Kode Klasifikasi
                </label>
                <input
                  value={tplForm.classificationCode}
                  onChange={(e) =>
                    setTplForm({ ...tplForm, classificationCode: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Kode Bidang
                </label>
                <input
                  value={tplForm.bidangCode}
                  onChange={(e) =>
                    setTplForm({ ...tplForm, bidangCode: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Masa Berlaku (Tahun, 0 = Tetap)
                </label>
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={tplForm.validityYears}
                  onChange={(e) =>
                    setTplForm({ ...tplForm, validityYears: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Template Judul (TENTANG)
              </label>
              <textarea
                rows={2}
                value={tplForm.titleTemplate}
                onChange={(e) =>
                  setTplForm({ ...tplForm, titleTemplate: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 p-2.5 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Menimbang (1 baris = 1 poin huruf a, b, c...)
              </label>
              <textarea
                rows={4}
                value={tplForm.menimbangText}
                onChange={(e) =>
                  setTplForm({ ...tplForm, menimbangText: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 p-2.5 text-xs leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mengingat / Dasar Hukum (1 baris = 1 peraturan)
              </label>
              <textarea
                rows={6}
                value={tplForm.mengingatText}
                onChange={(e) =>
                  setTplForm({ ...tplForm, mengingatText: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 p-2.5 text-xs leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tembusan (1 baris = 1 penerima)
              </label>
              <textarea
                rows={4}
                value={tplForm.tembusanText}
                onChange={(e) =>
                  setTplForm({ ...tplForm, tembusanText: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 p-2.5 text-xs leading-relaxed"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#111315] hover:bg-[#272A30] text-white text-xs font-bold px-5 py-2.5 cursor-pointer"
            >
              <Save className="h-4 w-4 text-amber-400" />
              Simpan Perubahan Template
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
