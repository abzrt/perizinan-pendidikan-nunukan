"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  School,
  Building2,
  Edit3,
  Trash2,
  FilePlus2,
  X,
} from "lucide-react";
import { SUB_JENJANG_BY_JENJANG } from "@/lib/constants";
import { JenjangBadge, StatusSekolahBadge } from "@/components/StatusBadge";

interface District {
  id: number;
  name: string;
}

interface Foundation {
  id: string;
  name: string;
  aktaNotarisNo: string;
  aktaNotarisDate: string;
  notarisName: string;
  skKemenkumhamNo: string;
  skKemenkumhamDate: string;
  ketuaName: string;
  phone: string;
  address: string;
  _count?: { schools: number };
}

interface SchoolItem {
  id: string;
  npsn: string;
  name: string;
  jenjang: string;
  subJenjang: string;
  statusSekolah: string;
  foundationId: string | null;
  foundation: Foundation | null;
  districtId: number;
  district: District;
  village: string;
  address: string;
  principalName: string;
  phone: string;
  email: string;
  skDocuments: {
    id: string;
    jenisSk: string;
    skNumber: string;
    workflowStatus: string;
  }[];
}

export default function SekolahPage() {
  const [tab, setTab] = useState<"schools" | "foundations">("schools");
  const [schools, setSchools] = useState<SchoolItem[]>([]);
  const [foundations, setFoundations] = useState<Foundation[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [jenjangFilter, setJenjangFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // School Modal State
  const [showSchoolModal, setShowSchoolModal] = useState(false);
  const [editingSchoolId, setEditingSchoolId] = useState<string | null>(null);
  const [schoolForm, setSchoolForm] = useState({
    npsn: "",
    name: "",
    jenjang: "SD",
    subJenjang: "SD",
    statusSekolah: "SWASTA",
    foundationId: "",
    districtId: "",
    village: "",
    address: "",
    principalName: "",
    phone: "",
    email: "",
  });

  // Foundation Modal State
  const [showFoundModal, setShowFoundModal] = useState(false);
  const [editingFoundId, setEditingFoundId] = useState<string | null>(null);
  const [foundForm, setFoundForm] = useState({
    name: "",
    aktaNotarisNo: "",
    aktaNotarisDate: "",
    notarisName: "",
    skKemenkumhamNo: "",
    skKemenkumhamDate: "",
    ketuaName: "",
    phone: "",
    address: "",
  });

  const [saving, setSaving] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (jenjangFilter !== "ALL") params.set("jenjang", jenjangFilter);
    if (statusFilter !== "ALL") params.set("statusSekolah", statusFilter);

    const [resSchools, resFound, resBoot] = await Promise.all([
      fetch(`/api/schools?${params.toString()}`),
      fetch("/api/foundations"),
      fetch("/api/master/bootstrap"),
    ]);

    const [sData, fData, bData] = await Promise.all([
      resSchools.json(),
      resFound.json(),
      resBoot.json(),
    ]);

    setSchools(sData.schools || []);
    setFoundations(fData.foundations || []);
    setDistricts(bData.districts || []);
    setLoading(false);
  }, [search, jenjangFilter, statusFilter]);

  useEffect(() => {
    const t = setTimeout(fetchAll, 150);
    return () => clearTimeout(t);
  }, [fetchAll]);

  function openNewSchool() {
    setEditingSchoolId(null);
    setSchoolForm({
      npsn: "",
      name: "",
      jenjang: "SD",
      subJenjang: "SD",
      statusSekolah: "SWASTA",
      foundationId: foundations[0]?.id || "",
      districtId: String(districts[0]?.id || ""),
      village: "",
      address: "",
      principalName: "",
      phone: "",
      email: "",
    });
    setShowSchoolModal(true);
  }

  function openEditSchool(s: SchoolItem) {
    setEditingSchoolId(s.id);
    setSchoolForm({
      npsn: s.npsn,
      name: s.name,
      jenjang: s.jenjang,
      subJenjang: s.subJenjang,
      statusSekolah: s.statusSekolah,
      foundationId: s.foundationId || "",
      districtId: String(s.districtId),
      village: s.village,
      address: s.address,
      principalName: s.principalName,
      phone: s.phone,
      email: s.email,
    });
    setShowSchoolModal(true);
  }

  async function saveSchool(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const url = editingSchoolId ? `/api/schools/${editingSchoolId}` : "/api/schools";
    const method = editingSchoolId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(schoolForm),
    });

    setSaving(false);
    if (res.ok) {
      setShowSchoolModal(false);
      fetchAll();
    } else {
      const err = await res.json();
      alert(err.error || "Gagal menyimpan satuan pendidikan.");
    }
  }

  async function deleteSchool(id: string) {
    if (!confirm("Hapus satuan pendidikan ini beserta seluruh draft SK terkait?")) return;
    await fetch(`/api/schools/${id}`, { method: "DELETE" });
    fetchAll();
  }

  function openNewFoundation() {
    setEditingFoundId(null);
    setFoundForm({
      name: "",
      aktaNotarisNo: "",
      aktaNotarisDate: "",
      notarisName: "",
      skKemenkumhamNo: "",
      skKemenkumhamDate: "",
      ketuaName: "",
      phone: "",
      address: "",
    });
    setShowFoundModal(true);
  }

  function openEditFoundation(f: Foundation) {
    setEditingFoundId(f.id);
    setFoundForm({
      name: f.name,
      aktaNotarisNo: f.aktaNotarisNo,
      aktaNotarisDate: f.aktaNotarisDate,
      notarisName: f.notarisName,
      skKemenkumhamNo: f.skKemenkumhamNo,
      skKemenkumhamDate: f.skKemenkumhamDate,
      ketuaName: f.ketuaName,
      phone: f.phone,
      address: f.address,
    });
    setShowFoundModal(true);
  }

  async function saveFoundation(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const url = editingFoundId
      ? `/api/foundations/${editingFoundId}`
      : "/api/foundations";
    const method = editingFoundId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(foundForm),
    });
    setSaving(false);
    if (res.ok) {
      setShowFoundModal(false);
      fetchAll();
    }
  }

  async function deleteFoundation(id: string) {
    if (!confirm("Hapus data yayasan ini?")) return;
    await fetch(`/api/foundations/${id}`, { method: "DELETE" });
    fetchAll();
  }

  const subOptions = SUB_JENJANG_BY_JENJANG[schoolForm.jenjang] || [
    { value: schoolForm.jenjang, label: schoolForm.jenjang },
  ];

  return (
    <div className="w-full px-5 sm:px-8 lg:px-10 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Direktori Satuan Pendidikan & Yayasan
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Master data PAUD, TK, SD, SMP Negeri/Swasta dan Yayasan Penyelenggara di Kab. Nunukan
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={openNewFoundation}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold px-3.5 py-2.5 cursor-pointer transition"
          >
            <Building2 className="h-4 w-4 text-amber-600" />
            Tambah Yayasan
          </button>
          <button
            onClick={openNewSchool}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#111315] hover:bg-[#272A30] text-white text-xs font-bold px-4 py-2.5 shadow cursor-pointer transition"
          >
            <Plus className="h-4 w-4 text-amber-400" />
            Tambah Sekolah
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          onClick={() => setTab("schools")}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition cursor-pointer ${
            tab === "schools"
              ? "border-[#111315] text-[#111315]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <School className="h-4 w-4" />
          Satuan Pendidikan ({schools.length})
        </button>
        <button
          onClick={() => setTab("foundations")}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition cursor-pointer ${
            tab === "foundations"
              ? "border-[#111315] text-[#111315]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Building2 className="h-4 w-4" />
          Yayasan Penyelenggara ({foundations.length})
        </button>
      </div>

      {tab === "schools" ? (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap gap-2.5 bg-white rounded-2xl border border-slate-200 p-3.5 shadow-xs">
            <div className="flex-1 min-w-[220px] relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama sekolah, NPSN, alamat..."
                className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-xs"
              />
            </div>
            <select
              value={jenjangFilter}
              onChange={(e) => setJenjangFilter(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
            >
              <option value="ALL">Semua Jenjang</option>
              <option value="PAUD">PAUD</option>
              <option value="TK">TK</option>
              <option value="SD">SD</option>
              <option value="SMP">SMP</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
            >
              <option value="ALL">Negeri & Swasta</option>
              <option value="NEGERI">Negeri</option>
              <option value="SWASTA">Swasta</option>
            </select>
          </div>

          {/* Table */}
          <div className="bg-white rounded-2xl border border-[#E8EAEF] shadow-[0_2px_10px_rgba(15,23,42,0.03)] overflow-hidden">
            {loading ? (
              <div className="p-10 text-center text-sm text-slate-500">Memuat data...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-3 font-bold">Satuan Pendidikan</th>
                      <th className="px-4 py-3 font-bold">Lokasi</th>
                      <th className="px-4 py-3 font-bold">Penyelenggara / Kepsek</th>
                      <th className="px-4 py-3 font-bold">Riwayat SK</th>
                      <th className="px-5 py-3 text-right font-bold">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {schools.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5">
                          <div className="font-bold text-slate-900">{s.name}</div>
                          <div className="flex items-center gap-1.5 mt-1">
                            <JenjangBadge jenjang={s.jenjang} />
                            <StatusSekolahBadge status={s.statusSekolah} />
                            <span className="text-xs font-mono text-slate-500">
                              NPSN: {s.npsn || "-"}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                          <div className="font-semibold text-slate-800">
                            Kec. {s.district.name}
                          </div>
                          <div className="text-slate-500 mt-0.5">
                            {s.address}
                            {s.village ? `, ${s.village}` : ""}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                          <div className="font-semibold text-slate-800">
                            {s.statusSekolah === "SWASTA"
                              ? s.foundation?.name || "(Belum pilih yayasan)"
                              : "Pemerintah Kab. Nunukan"}
                          </div>
                          <div className="text-slate-500 mt-0.5">
                            Kepsek: {s.principalName || "-"}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                          {s.skDocuments.length === 0 ? (
                            <span className="text-slate-400">Belum ada SK</span>
                          ) : (
                            <div className="space-y-1">
                              {s.skDocuments.slice(0, 2).map((d) => (
                                <Link
                                  key={d.id}
                                  href={`/sk/${d.id}`}
                                  className="block text-[11px] font-semibold text-[#111315] hover:underline"
                                >
                                  {d.jenisSk === "PENDIRIAN" ? "Pendirian" : "Operasional"} (
                                  {d.workflowStatus})
                                </Link>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <Link
                              href={`/sk/buat?schoolId=${s.id}`}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#111315] hover:bg-[#272A30] text-white text-xs font-bold px-2.5 py-1.5 transition"
                            >
                              <FilePlus2 className="h-3.5 w-3.5" />
                              Buat SK
                            </Link>
                            <button
                              onClick={() => openEditSchool(s)}
                              className="rounded-lg border border-slate-300 p-1.5 text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => deleteSchool(s.id)}
                              className="rounded-lg border border-rose-200 p-1.5 text-rose-700 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {foundations.map((f) => (
            <div
              key={f.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-sm">{f.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Ketua: {f.ketuaName || "-"}</p>
                  </div>
                  <span className="rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold px-2.5 py-0.5">
                    {f._count?.schools || 0} Sekolah
                  </span>
                </div>
                <div className="mt-3 text-xs space-y-1 text-slate-600">
                  <div>
                    <strong>Akta Notaris:</strong> No. {f.aktaNotarisNo || "-"} ({f.notarisName || "-"})
                  </div>
                  <div>
                    <strong>SK Kemenkumham:</strong> {f.skKemenkumhamNo || "-"}
                  </div>
                  <div>
                    <strong>Alamat:</strong> {f.address || "-"}
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  onClick={() => openEditFoundation(f)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  onClick={() => deleteFoundation(f.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Tambah/Edit Sekolah */}
      {showSchoolModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-base font-extrabold text-slate-900">
                {editingSchoolId ? "Edit Satuan Pendidikan" : "Tambah Satuan Pendidikan Baru"}
              </h2>
              <button onClick={() => setShowSchoolModal(false)} className="cursor-pointer">
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={saveSchool} className="mt-4 space-y-3.5">
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Satuan Pendidikan *
                  </label>
                  <input
                    required
                    value={schoolForm.name}
                    onChange={(e) => setSchoolForm({ ...schoolForm, name: e.target.value })}
                    placeholder="Contoh: TK Negeri Pembina Nunukan"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Jenjang *</label>
                  <select
                    value={schoolForm.jenjang}
                    onChange={(e) => {
                      const j = e.target.value;
                      const firstSub = SUB_JENJANG_BY_JENJANG[j]?.[0]?.value || j;
                      setSchoolForm({ ...schoolForm, jenjang: j, subJenjang: firstSub });
                    }}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="PAUD">PAUD</option>
                    <option value="TK">TK</option>
                    <option value="SD">SD</option>
                    <option value="SMP">SMP</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Bentuk Pendidikan
                  </label>
                  <select
                    value={schoolForm.subJenjang}
                    onChange={(e) =>
                      setSchoolForm({ ...schoolForm, subJenjang: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    {subOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Status *</label>
                  <select
                    value={schoolForm.statusSekolah}
                    onChange={(e) =>
                      setSchoolForm({ ...schoolForm, statusSekolah: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="NEGERI">Negeri</option>
                    <option value="SWASTA">Swasta</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    NPSN (Kosongkan jika baru)
                  </label>
                  <input
                    value={schoolForm.npsn}
                    onChange={(e) => setSchoolForm({ ...schoolForm, npsn: e.target.value })}
                    placeholder="8 digit NPSN"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                {schoolForm.statusSekolah === "SWASTA" && (
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Yayasan / Badan Penyelenggara
                    </label>
                    <select
                      value={schoolForm.foundationId}
                      onChange={(e) =>
                        setSchoolForm({ ...schoolForm, foundationId: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                    >
                      <option value="">-- Pilih Yayasan --</option>
                      {foundations.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Kecamatan (Kab. Nunukan) *
                  </label>
                  <select
                    required
                    value={schoolForm.districtId}
                    onChange={(e) =>
                      setSchoolForm({ ...schoolForm, districtId: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    {districts.map((d) => (
                      <option key={d.id} value={d.id}>
                        Kec. {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Desa / Kelurahan
                  </label>
                  <input
                    value={schoolForm.village}
                    onChange={(e) =>
                      setSchoolForm({ ...schoolForm, village: e.target.value })
                    }
                    placeholder="Contoh: Nunukan Timur"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Alamat Jalan / RT *
                  </label>
                  <input
                    required
                    value={schoolForm.address}
                    onChange={(e) =>
                      setSchoolForm({ ...schoolForm, address: e.target.value })
                    }
                    placeholder="Contoh: Jl. TVRI RT 06 No. 12"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Kepala Sekolah / Pengelola
                  </label>
                  <input
                    value={schoolForm.principalName}
                    onChange={(e) =>
                      setSchoolForm({ ...schoolForm, principalName: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nomor HP / Telepon
                  </label>
                  <input
                    value={schoolForm.phone}
                    onChange={(e) =>
                      setSchoolForm({ ...schoolForm, phone: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowSchoolModal(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#111315] hover:bg-[#272A30] text-white px-5 py-2 text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {saving ? "Menyimpan..." : "Simpan Satuan Pendidikan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tambah/Edit Yayasan */}
      {showFoundModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-base font-extrabold text-slate-900">
                {editingFoundId ? "Edit Yayasan Penyelenggara" : "Tambah Yayasan Baru"}
              </h2>
              <button onClick={() => setShowFoundModal(false)} className="cursor-pointer">
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={saveFoundation} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nama Yayasan *
                </label>
                <input
                  required
                  value={foundForm.name}
                  onChange={(e) => setFoundForm({ ...foundForm, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nomor Akta Notaris
                  </label>
                  <input
                    value={foundForm.aktaNotarisNo}
                    onChange={(e) =>
                      setFoundForm({ ...foundForm, aktaNotarisNo: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tanggal Akta Notaris
                  </label>
                  <input
                    type="date"
                    value={foundForm.aktaNotarisDate}
                    onChange={(e) =>
                      setFoundForm({ ...foundForm, aktaNotarisDate: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Notaris
                  </label>
                  <input
                    value={foundForm.notarisName}
                    onChange={(e) =>
                      setFoundForm({ ...foundForm, notarisName: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nomor SK Kemenkumham
                  </label>
                  <input
                    value={foundForm.skKemenkumhamNo}
                    onChange={(e) =>
                      setFoundForm({ ...foundForm, skKemenkumhamNo: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tanggal SK Kemenkumham
                  </label>
                  <input
                    type="date"
                    value={foundForm.skKemenkumhamDate}
                    onChange={(e) =>
                      setFoundForm({ ...foundForm, skKemenkumhamDate: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Ketua Yayasan
                  </label>
                  <input
                    value={foundForm.ketuaName}
                    onChange={(e) =>
                      setFoundForm({ ...foundForm, ketuaName: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Telepon
                  </label>
                  <input
                    value={foundForm.phone}
                    onChange={(e) =>
                      setFoundForm({ ...foundForm, phone: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Alamat Yayasan
                  </label>
                  <input
                    value={foundForm.address}
                    onChange={(e) =>
                      setFoundForm({ ...foundForm, address: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowFoundModal(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#111315] hover:bg-[#272A30] text-white px-5 py-2 text-xs font-bold cursor-pointer"
                >
                  Simpan Yayasan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
