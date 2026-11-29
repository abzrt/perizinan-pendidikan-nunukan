"use client";

import { Suspense, useEffect, useState, useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Sparkles,
  Save,
  Send,
  CheckCircle2,
  Printer,
  RefreshCw,
  Plus,
  Trash2,
  Wand2,
  ZoomIn,
  ZoomOut,
  ArrowLeft,
  Building2,
} from "lucide-react";
import {
  DiktumItem,
  formatInputDate,
  safeJsonParse,
  SUB_JENJANG_BY_JENJANG,
} from "@/lib/constants";
import { buildVariables, renderTemplateContent } from "@/lib/sk-engine";
import { SkPaperPreview, SkPaperData } from "@/components/SkPaperPreview";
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
}

interface School {
  id: string;
  npsn: string;
  name: string;
  jenjang: string;
  subJenjang: string;
  statusSekolah: string;
  address: string;
  village: string;
  principalName: string;
  districtId: number;
  district: District;
  foundationId: string | null;
  foundation: Foundation | null;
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

interface AppSetting {
  kopLine1: string;
  kopLine2: string;
  kopAddress: string;
  kopContact: string;
  logoUrl: string;
  defaultPaperSize: string;
  cityName: string;
}

function SkBuilderContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("editId");
  const renewFromId = searchParams.get("renewFrom");
  const preSchoolId = searchParams.get("schoolId");
  const applicationId = searchParams.get("applicationId");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [userRole, setUserRole] = useState("OPERATOR");

  // Master data
  const [setting, setSetting] = useState<AppSetting>({
    kopLine1: "PEMERINTAH KABUPATEN NUNUKAN",
    kopLine2: "DINAS PENDIDIKAN",
    kopAddress:
      "Jalan Ujang Dewa Sedadap, Kecamatan Nunukan Selatan, Kabupaten Nunukan, Kalimantan Utara 77482",
    kopContact: "Telp. (0556) 21034  |  Pos-el: disdik@nunukankab.go.id",
    logoUrl: "/assets/logo-nunukan.png",
    defaultPaperSize: "F4",
    cityName: "Nunukan",
  });
  const [districts, setDistricts] = useState<District[]>([]);
  const [signatories, setSignatories] = useState<Signatory[]>([]);
  const [templates, setTemplates] = useState<SkTemplate[]>([]);
  const [foundations, setFoundations] = useState<Foundation[]>([]);
  const [schools, setSchools] = useState<School[]>([]);

  // Active wizard step & preview zoom
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [zoom, setZoom] = useState(0.72);

  // Form state
  const [jenisSk, setJenisSk] = useState<"PENDIRIAN" | "OPERASIONAL">("OPERASIONAL");
  const [tipePermohonan, setTipePermohonan] = useState<"BARU" | "PERPANJANGAN" | "PERUBAHAN">("BARU");
  const [schoolId, setSchoolId] = useState("");
  const [signatoryId, setSignatoryId] = useState("");
  const [skNumber, setSkNumber] = useState("");
  const [verificationCode, setVerificationCode] = useState("AUTO-QR-NUNUKAN");
  const [paperSize, setPaperSize] = useState<"F4" | "A4">("F4");

  const todayStr = formatInputDate(new Date());
  const [issuedDate, setIssuedDate] = useState(todayStr);
  const [validFrom, setValidFrom] = useState(todayStr);
  const [hasExpiry, setHasExpiry] = useState(true);
  const [validUntil, setValidUntil] = useState("");
  const [suratPermohonanNo, setSuratPermohonanNo] = useState("");
  const [suratPermohonanDate, setSuratPermohonanDate] = useState("");
  const [beritaAcaraNo, setBeritaAcaraNo] = useState("");
  const [beritaAcaraDate, setBeritaAcaraDate] = useState("");

  // Redaksi SK state
  const [tentang, setTentang] = useState("");
  const [menimbang, setMenimbang] = useState<string[]>([]);
  const [mengingat, setMengingat] = useState<string[]>([]);
  const [memperhatikan, setMemperhatikan] = useState<string[]>([]);
  const [diktum, setDiktum] = useState<DiktumItem[]>([]);
  const [tembusan, setTembusan] = useState<string[]>([]);

  // Quick inline create school
  const [showQuickSchool, setShowQuickSchool] = useState(false);
  const [quickSchool, setQuickSchool] = useState({
    name: "",
    npsn: "",
    jenjang: "PAUD",
    subJenjang: "KB",
    statusSekolah: "SWASTA",
    districtId: "",
    village: "",
    address: "",
    principalName: "",
    foundationId: "",
    newFoundationName: "",
    newAktaNo: "",
    newKemenkumhamNo: "",
  });

  const selectedSchool = useMemo(
    () => schools.find((s) => s.id === schoolId) || null,
    [schools, schoolId]
  );

  const selectedSignatory = useMemo(
    () => signatories.find((s) => s.id === signatoryId) || signatories[0] || null,
    [signatories, signatoryId]
  );

  const fetchNextNumber = useCallback(
    async (
      targetJenis: string,
      targetJenjang: string,
      targetStatus: string,
      targetDate: string
    ) => {
      const qs = new URLSearchParams({
        jenisSk: targetJenis,
        jenjang: targetJenjang,
        statusSekolah: targetStatus,
        issuedDate: targetDate,
      });
      const res = await fetch(`/api/sk/next-number?${qs.toString()}`);
      if (res.ok) {
        const d = await res.json();
        setSkNumber(d.skNumber);
      }
    },
    []
  );

  const applyTemplateFor = useCallback(
    (params: {
      school: School;
      jenis: "PENDIRIAN" | "OPERASIONAL";
      tipe: string;
      fromDate: string;
      untilDate: string | null;
      permohonanNo?: string;
      permohonanDate?: string;
      baNo?: string;
      baDate?: string;
      tplList?: SkTemplate[];
      updateDates?: boolean;
    }) => {
      const list = params.tplList || templates;
      const tpl = list.find(
        (t) =>
          t.jenisSk === params.jenis &&
          t.jenjang === params.school.jenjang &&
          t.statusSekolah === params.school.statusSekolah
      );
      if (!tpl) return;

      let computedUntil = params.untilDate;
      if (params.updateDates) {
        if (tpl.validityYears > 0) {
          const d = new Date(params.fromDate || new Date());
          d.setFullYear(d.getFullYear() + tpl.validityYears);
          computedUntil = formatInputDate(d);
          setHasExpiry(true);
          setValidUntil(computedUntil);
        } else {
          computedUntil = null;
          setHasExpiry(false);
          setValidUntil("");
        }
      }

      const vars = buildVariables({
        school: params.school,
        jenisSk: params.jenis,
        tipePermohonan: params.tipe,
        validFrom: params.fromDate || new Date(),
        validUntil: computedUntil,
        validityYears: tpl.validityYears,
        suratPermohonanNo: params.permohonanNo ?? suratPermohonanNo,
        suratPermohonanDate: params.permohonanDate ?? suratPermohonanDate,
        beritaAcaraNo: params.baNo ?? beritaAcaraNo,
        beritaAcaraDate: params.baDate ?? beritaAcaraDate,
      });

      const rendered = renderTemplateContent({
        titleTemplate: tpl.titleTemplate,
        menimbang: safeJsonParse<string[]>(tpl.menimbangJson, []),
        mengingat: safeJsonParse<string[]>(tpl.mengingatJson, []),
        diktum: safeJsonParse<DiktumItem[]>(tpl.diktumJson, []),
        tembusan: safeJsonParse<string[]>(tpl.tembusanJson, []),
        vars,
      });

      setTentang(rendered.tentang);
      setMenimbang(rendered.menimbang);
      setMengingat(rendered.mengingat);
      setMemperhatikan(rendered.memperhatikan);
      setDiktum(rendered.diktum);
      setTembusan(rendered.tembusan);
    },
    [templates, suratPermohonanNo, suratPermohonanDate, beritaAcaraNo, beritaAcaraDate]
  );

  // Initial load
  useEffect(() => {
    async function init() {
      const [resBoot, resMe] = await Promise.all([
        fetch("/api/master/bootstrap"),
        fetch("/api/auth/me"),
      ]);
      const boot = await resBoot.json();
      const me = await resMe.json();

      if (me.user?.role) setUserRole(me.user.role);
      if (boot.setting) {
        setSetting(boot.setting);
        setPaperSize(boot.setting.defaultPaperSize === "A4" ? "A4" : "F4");
      }
      setDistricts(boot.districts || []);
      setSignatories(boot.signatories || []);
      setTemplates(boot.templates || []);
      setFoundations(boot.foundations || []);
      setSchools(boot.schools || []);

      if (boot.districts?.[0]) {
        setQuickSchool((prev) => ({
          ...prev,
          districtId: String(boot.districts[0].id),
        }));
      }

      const defaultSig =
        boot.signatories?.find((s: Signatory) => s.isDefault) || boot.signatories?.[0];
      if (defaultSig) setSignatoryId(defaultSig.id);

      // Edit Mode
      if (editId) {
        const resDoc = await fetch(`/api/sk/${editId}`);
        if (resDoc.ok) {
          const { document: d } = await resDoc.json();
          setJenisSk(d.jenisSk);
          setTipePermohonan(d.tipePermohonan);
          setSchoolId(d.schoolId);
          setSignatoryId(d.signatoryId);
          setSkNumber(d.skNumber);
          setVerificationCode(d.verificationCode);
          setPaperSize(d.paperSize === "A4" ? "A4" : "F4");
          setIssuedDate(formatInputDate(d.issuedDate));
          setValidFrom(formatInputDate(d.validFrom));
          setHasExpiry(Boolean(d.validUntil));
          setValidUntil(d.validUntil ? formatInputDate(d.validUntil) : "");
          setSuratPermohonanNo(d.suratPermohonanNo || "");
          setSuratPermohonanDate(d.suratPermohonanDate || "");
          setBeritaAcaraNo(d.beritaAcaraNo || "");
          setBeritaAcaraDate(d.beritaAcaraDate || "");
          setTentang(d.tentang);
          setMenimbang(safeJsonParse<string[]>(d.menimbangJson, []));
          setMengingat(safeJsonParse<string[]>(d.mengingatJson, []));
          setMemperhatikan(safeJsonParse<string[]>(d.memperhatikanJson, []));
          setDiktum(safeJsonParse<DiktumItem[]>(d.diktumJson, []));
          setTembusan(safeJsonParse<string[]>(d.tembusanJson, []));
        }
        setLoading(false);
        return;
      }

      // Renew Mode
      if (renewFromId) {
        const resDoc = await fetch(`/api/sk/${renewFromId}`);
        if (resDoc.ok) {
          const { document: d } = await resDoc.json();
          const targetSchool = (boot.schools || []).find(
            (s: School) => s.id === d.schoolId
          );
          setJenisSk("OPERASIONAL");
          setTipePermohonan("PERPANJANGAN");
          setSchoolId(d.schoolId);
          setSignatoryId(d.signatoryId);
          if (targetSchool) {
            applyTemplateFor({
              school: targetSchool,
              jenis: "OPERASIONAL",
              tipe: "PERPANJANGAN",
              fromDate: todayStr,
              untilDate: null,
              tplList: boot.templates,
              updateDates: true,
            });
            await fetchNextNumber(
              "OPERASIONAL",
              targetSchool.jenjang,
              targetSchool.statusSekolah,
              todayStr
            );
          }
        }
        setLoading(false);
        return;
      }

      // From Online Application Mode
      if (applicationId) {
        const resApp = await fetch(`/api/permohonan/${applicationId}`);
        const targetSchool = (boot.schools || []).find(
          (s: School) => s.id === preSchoolId
        );
        if (resApp.ok && targetSchool) {
          const { application: app } = await resApp.json();
          const jSk = app.jenisSk === "PENDIRIAN" ? "PENDIRIAN" : "OPERASIONAL";
          const tP =
            app.tipePermohonan === "PERPANJANGAN" || app.tipePermohonan === "PERUBAHAN"
              ? app.tipePermohonan
              : "BARU";
          setJenisSk(jSk);
          setTipePermohonan(tP);
          setSchoolId(targetSchool.id);
          setSuratPermohonanNo(app.suratPermohonanNo || "");
          setSuratPermohonanDate(app.suratPermohonanDate || "");
          applyTemplateFor({
            school: targetSchool,
            jenis: jSk,
            tipe: tP,
            fromDate: todayStr,
            untilDate: null,
            permohonanNo: app.suratPermohonanNo || "",
            permohonanDate: app.suratPermohonanDate || "",
            tplList: boot.templates,
            updateDates: true,
          });
          await fetchNextNumber(
            jSk,
            targetSchool.jenjang,
            targetSchool.statusSekolah,
            todayStr
          );
          setLoading(false);
          return;
        }
      }

      // New SK Mode
      const initialSchool =
        (boot.schools || []).find((s: School) => s.id === preSchoolId) ||
        boot.schools?.[0];
      if (initialSchool) {
        setSchoolId(initialSchool.id);
        applyTemplateFor({
          school: initialSchool,
          jenis: "OPERASIONAL",
          tipe: "BARU",
          fromDate: todayStr,
          untilDate: null,
          tplList: boot.templates,
          updateDates: true,
        });
        await fetchNextNumber(
          "OPERASIONAL",
          initialSchool.jenjang,
          initialSchool.statusSekolah,
          todayStr
        );
      }

      setLoading(false);
    }

    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editId, renewFromId, preSchoolId]);

  function handleSchoolOrTypeChange(
    newSchoolId: string,
    newJenis: "PENDIRIAN" | "OPERASIONAL",
    newTipe: "BARU" | "PERPANJANGAN" | "PERUBAHAN"
  ) {
    setSchoolId(newSchoolId);
    setJenisSk(newJenis);
    setTipePermohonan(newTipe);
    const s = schools.find((x) => x.id === newSchoolId);
    if (s) {
      applyTemplateFor({
        school: s,
        jenis: newJenis,
        tipe: newTipe,
        fromDate: validFrom,
        untilDate: hasExpiry ? validUntil : null,
        updateDates: true,
      });
      if (!editId) {
        fetchNextNumber(newJenis, s.jenjang, s.statusSekolah, issuedDate);
      }
    }
  }

  async function handleCreateQuickSchool(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/schools", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: quickSchool.name,
        npsn: quickSchool.npsn,
        jenjang: quickSchool.jenjang,
        subJenjang: quickSchool.subJenjang,
        statusSekolah: quickSchool.statusSekolah,
        districtId: Number(quickSchool.districtId),
        village: quickSchool.village,
        address: quickSchool.address,
        principalName: quickSchool.principalName,
        foundationId: quickSchool.foundationId || null,
        newFoundation:
          quickSchool.statusSekolah === "SWASTA" && quickSchool.newFoundationName
            ? {
                name: quickSchool.newFoundationName,
                aktaNotarisNo: quickSchool.newAktaNo,
                skKemenkumhamNo: quickSchool.newKemenkumhamNo,
              }
            : undefined,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Gagal menambah sekolah.");
      return;
    }

    const created: School = data.school;
    const nextSchools = [created, ...schools];
    setSchools(nextSchools);
    setShowQuickSchool(false);
    setSchoolId(created.id);
    applyTemplateFor({
      school: created,
      jenis: jenisSk,
      tipe: tipePermohonan,
      fromDate: validFrom,
      untilDate: hasExpiry ? validUntil : null,
      updateDates: true,
    });
    fetchNextNumber(jenisSk, created.jenjang, created.statusSekolah, issuedDate);
  }

  async function handleSave(targetStatus: "DRAFT" | "VERIFIKASI" | "TERBIT") {
    if (!selectedSchool || !selectedSignatory) {
      setError("Pilih satuan pendidikan dan pejabat penandatangan terlebih dahulu.");
      return;
    }
    setSaving(true);
    setError("");

    const payload = {
      schoolId: selectedSchool.id,
      signatoryId: selectedSignatory.id,
      jenisSk,
      tipePermohonan,
      skNumber,
      tentang,
      issuedDate,
      validFrom,
      validUntil: hasExpiry && validUntil ? validUntil : null,
      suratPermohonanNo,
      suratPermohonanDate,
      beritaAcaraNo,
      beritaAcaraDate,
      menimbang,
      mengingat,
      memperhatikan,
      diktum,
      tembusan,
      paperSize,
      workflowStatus: targetStatus,
      applicationId: applicationId || undefined,
    };

    try {
      const url = editId ? `/api/sk/${editId}` : "/api/sk";
      const method = editId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Gagal menyimpan SK.");
        setSaving(false);
        return;
      }

      const savedId = data.document.id;
      if (editId && targetStatus !== "DRAFT") {
        const wfAction =
          targetStatus === "TERBIT" ? "APPROVE_ISSUE" : "SUBMIT_VERIFY";
        await fetch(`/api/sk/${savedId}/workflow`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: wfAction }),
        });
      }

      router.push(`/sk/${savedId}`);
    } catch {
      setError("Terjadi kesalahan jaringan saat menyimpan SK.");
      setSaving(false);
    }
  }

  const previewData: SkPaperData = {
    setting,
    skNumber,
    tentang,
    jenisSk,
    issuedDate,
    validFrom,
    validUntil: hasExpiry ? validUntil : null,
    paperSize,
    verificationCode,
    workflowStatus: editId ? "DRAFT" : "PREVIEW",
    school: selectedSchool
      ? {
          name: selectedSchool.name,
          npsn: selectedSchool.npsn,
          jenjang: selectedSchool.jenjang,
          subJenjang: selectedSchool.subJenjang,
          statusSekolah: selectedSchool.statusSekolah,
          address: selectedSchool.address,
          village: selectedSchool.village,
          districtName: selectedSchool.district.name,
          principalName: selectedSchool.principalName,
          foundationName: selectedSchool.foundation?.name,
          aktaNotarisNo: selectedSchool.foundation?.aktaNotarisNo,
          skKemenkumhamNo: selectedSchool.foundation?.skKemenkumhamNo,
        }
      : {
          name: "Nama Satuan Pendidikan",
          npsn: "-",
          jenjang: "SD",
          subJenjang: "SD",
          statusSekolah: "SWASTA",
          address: "Alamat Sekolah",
          village: "-",
          districtName: "Nunukan",
          principalName: "-",
        },
    signatory: selectedSignatory || {
      name: "Kepala Dinas Pendidikan",
      nip: "-",
      pangkatGolongan: "-",
      jabatan: "Kepala Dinas Pendidikan Kabupaten Nunukan",
    },
    menimbang,
    mengingat,
    memperhatikan,
    diktum,
    tembusan,
  };

  if (loading) {
    return (
      <div className="p-8 text-sm text-slate-500">
        Menyiapkan Split-Screen Live SK Builder...
      </div>
    );
  }

  const canDirectIssue = ["SUPER_ADMIN", "PIMPINAN"].includes(userRole);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Top Builder Header Bar */}
      <div className="no-print sticky top-0 z-20 bg-white border-b border-slate-200 px-5 py-3 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3">
          <Link
            href="/sk"
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-extrabold text-slate-900">
                {editId
                  ? "Sunting Dokumen SK"
                  : renewFromId
                  ? "Perpanjangan SK Izin Operasional"
                  : "Buat SK Perizinan Pendidikan Baru"}
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                <Sparkles className="h-3 w-3" />
                Live Preview {paperSize}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              PAUD • TK • SD • SMP (Negeri & Swasta) — Dinas Pendidikan Kabupaten Nunukan
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave("DRAFT")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold px-3.5 py-2 cursor-pointer transition"
          >
            <Save className="h-3.5 w-3.5" />
            Simpan Draft
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave("VERIFIKASI")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold px-3.5 py-2 shadow-xs cursor-pointer transition"
          >
            <Send className="h-3.5 w-3.5" />
            Ajukan Verifikasi
          </button>

          {canDirectIssue && (
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave("TERBIT")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 shadow-xs cursor-pointer transition"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Simpan & Terbitkan SK
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="no-print mx-5 mt-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-bold text-rose-700">
          {error}
        </div>
      )}

      {/* Split-Screen Main Area */}
      <div className="flex-1 grid xl:grid-cols-12">
        {/* LEFT PANE: Structured Form Wizard */}
        <div className="no-print xl:col-span-5 border-r border-slate-200 bg-white flex flex-col">
          {/* Step Tabs */}
          <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50">
            {[
              { n: 1, title: "1. Sekolah & Jenis" },
              { n: 2, title: "2. Nomor & Pejabat" },
              { n: 3, title: "3. Redaksi SK" },
            ].map((s) => (
              <button
                key={s.n}
                type="button"
                onClick={() => setStep(s.n as 1 | 2 | 3)}
                className={`py-3 px-2 text-xs font-bold border-b-2 transition cursor-pointer ${
                  step === s.n
                    ? "border-[#0F2C59] text-[#0F2C59] bg-white"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                {s.title}
              </button>
            ))}
          </div>

          <div className="p-5 space-y-5 overflow-y-auto max-h-[calc(100vh-130px)]">
            {/* STEP 1 */}
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase mb-2">
                    Jenis Surat Keputusan (SK)
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(["PENDIRIAN", "OPERASIONAL"] as const).map((j) => (
                      <button
                        key={j}
                        type="button"
                        onClick={() =>
                          handleSchoolOrTypeChange(schoolId, j, tipePermohonan)
                        }
                        className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                          jenisSk === j
                            ? "border-[#0F2C59] bg-blue-50/70 ring-1 ring-[#0F2C59]"
                            : "border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <div className="text-xs font-extrabold text-slate-900">
                          {j === "PENDIRIAN"
                            ? "SK Izin Pendirian"
                            : "SK Izin Operasional"}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {j === "PENDIRIAN"
                            ? "Pendirian baru satuan pendidikan"
                            : "Legalitas operasional & Dapodik"}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Tipe Permohonan
                  </label>
                  <select
                    value={tipePermohonan}
                    onChange={(e) =>
                      handleSchoolOrTypeChange(
                        schoolId,
                        jenisSk,
                        e.target.value as "BARU" | "PERPANJANGAN" | "PERUBAHAN"
                      )
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="BARU">Permohonan Baru</option>
                    <option value="PERPANJANGAN">Perpanjangan Izin</option>
                    <option value="PERUBAHAN">Perubahan Data / Nama</option>
                  </select>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Pilih Satuan Pendidikan (PAUD / TK / SD / SMP)
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowQuickSchool(!showQuickSchool)}
                      className="text-xs font-bold text-[#0F2C59] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {showQuickSchool ? "Tutup Form" : "Sekolah Baru"}
                    </button>
                  </div>

                  {!showQuickSchool ? (
                    <select
                      value={schoolId}
                      onChange={(e) =>
                        handleSchoolOrTypeChange(e.target.value, jenisSk, tipePermohonan)
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white"
                    >
                      <option value="">-- Pilih Satuan Pendidikan --</option>
                      {schools.map((s) => (
                        <option key={s.id} value={s.id}>
                          [{s.jenjang} {s.statusSekolah}] {s.name} — Kec. {s.district.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <form
                      onSubmit={handleCreateQuickSchool}
                      className="rounded-2xl border border-blue-200 bg-blue-50/40 p-4 space-y-2.5"
                    >
                      <div className="text-xs font-extrabold text-[#0F2C59] flex items-center gap-1.5">
                        <Building2 className="h-4 w-4" />
                        Input Cepat Satuan Pendidikan Baru
                      </div>
                      <input
                        required
                        placeholder="Nama Sekolah (mis. TK Bunda Pertiwi Nunukan)"
                        value={quickSchool.name}
                        onChange={(e) =>
                          setQuickSchool({ ...quickSchool, name: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                      />
                      <div className="grid grid-cols-3 gap-2">
                        <select
                          value={quickSchool.jenjang}
                          onChange={(e) => {
                            const j = e.target.value;
                            const firstSub = SUB_JENJANG_BY_JENJANG[j]?.[0]?.value || j;
                            setQuickSchool({
                              ...quickSchool,
                              jenjang: j,
                              subJenjang: firstSub,
                            });
                          }}
                          className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        >
                          <option value="PAUD">PAUD</option>
                          <option value="TK">TK</option>
                          <option value="SD">SD</option>
                          <option value="SMP">SMP</option>
                        </select>
                        <select
                          value={quickSchool.statusSekolah}
                          onChange={(e) =>
                            setQuickSchool({
                              ...quickSchool,
                              statusSekolah: e.target.value,
                            })
                          }
                          className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        >
                          <option value="NEGERI">Negeri</option>
                          <option value="SWASTA">Swasta</option>
                        </select>
                        <input
                          placeholder="NPSN (opsional)"
                          value={quickSchool.npsn}
                          onChange={(e) =>
                            setQuickSchool({ ...quickSchool, npsn: e.target.value })
                          }
                          className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={quickSchool.districtId}
                          onChange={(e) =>
                            setQuickSchool({ ...quickSchool, districtId: e.target.value })
                          }
                          className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        >
                          {districts.map((d) => (
                            <option key={d.id} value={d.id}>
                              Kec. {d.name}
                            </option>
                          ))}
                        </select>
                        <input
                          placeholder="Desa / Kelurahan"
                          value={quickSchool.village}
                          onChange={(e) =>
                            setQuickSchool({ ...quickSchool, village: e.target.value })
                          }
                          className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        />
                      </div>
                      <input
                        required
                        placeholder="Alamat Jalan / RT"
                        value={quickSchool.address}
                        onChange={(e) =>
                          setQuickSchool({ ...quickSchool, address: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                      />
                      <input
                        placeholder="Nama Kepala Sekolah"
                        value={quickSchool.principalName}
                        onChange={(e) =>
                          setQuickSchool({
                            ...quickSchool,
                            principalName: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                      />
                      {quickSchool.statusSekolah === "SWASTA" && (
                        <div className="space-y-2 pt-1 border-t border-blue-200/60">
                          <select
                            value={quickSchool.foundationId}
                            onChange={(e) =>
                              setQuickSchool({
                                ...quickSchool,
                                foundationId: e.target.value,
                              })
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                          >
                            <option value="">-- Pilih Yayasan atau Isi Baru di Bawah --</option>
                            {foundations.map((f) => (
                              <option key={f.id} value={f.id}>
                                {f.name}
                              </option>
                            ))}
                          </select>
                          {!quickSchool.foundationId && (
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                placeholder="Nama Yayasan Baru"
                                value={quickSchool.newFoundationName}
                                onChange={(e) =>
                                  setQuickSchool({
                                    ...quickSchool,
                                    newFoundationName: e.target.value,
                                  })
                                }
                                className="col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                              />
                              <input
                                placeholder="No. Akta Notaris"
                                value={quickSchool.newAktaNo}
                                onChange={(e) =>
                                  setQuickSchool({
                                    ...quickSchool,
                                    newAktaNo: e.target.value,
                                  })
                                }
                                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                              />
                              <input
                                placeholder="No. SK Kemenkumham"
                                value={quickSchool.newKemenkumhamNo}
                                onChange={(e) =>
                                  setQuickSchool({
                                    ...quickSchool,
                                    newKemenkumhamNo: e.target.value,
                                  })
                                }
                                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                              />
                            </div>
                          )}
                        </div>
                      )}
                      <button
                        type="submit"
                        className="w-full rounded-lg bg-[#0F2C59] text-white text-xs font-bold py-2 cursor-pointer"
                      >
                        Simpan & Gunakan Sekolah Ini
                      </button>
                    </form>
                  )}
                </div>

                {/* Selected School Summary Card */}
                {selectedSchool && (
                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-sm text-slate-900">
                        {selectedSchool.name}
                      </span>
                      <div className="flex gap-1">
                        <JenjangBadge jenjang={selectedSchool.jenjang} />
                        <StatusSekolahBadge status={selectedSchool.statusSekolah} />
                      </div>
                    </div>
                    <div className="text-xs text-slate-600 space-y-0.5">
                      <div>
                        <strong>Alamat:</strong> {selectedSchool.address}
                        {selectedSchool.village ? `, ${selectedSchool.village}` : ""}, Kec.{" "}
                        {selectedSchool.district.name}
                      </div>
                      <div>
                        <strong>Penyelenggara:</strong>{" "}
                        {selectedSchool.statusSekolah === "SWASTA"
                          ? selectedSchool.foundation?.name || "-"
                          : "Pemerintah Kabupaten Nunukan"}
                      </div>
                      <div>
                        <strong>Kepala Sekolah:</strong> {selectedSchool.principalName || "-"}
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="rounded-xl bg-[#0F2C59] hover:bg-[#163B73] text-white text-xs font-bold px-5 py-2.5 cursor-pointer"
                  >
                    Lanjut ke Nomor & Pejabat →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-slate-700">Nomor SK Resmi</label>
                    {selectedSchool && (
                      <button
                        type="button"
                        onClick={() =>
                          fetchNextNumber(
                            jenisSk,
                            selectedSchool.jenjang,
                            selectedSchool.statusSekolah,
                            issuedDate
                          )
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0F2C59] hover:underline cursor-pointer"
                      >
                        <RefreshCw className="h-3 w-3" />
                        Generate Nomor Otomatis
                      </button>
                    )}
                  </div>
                  <input
                    value={skNumber}
                    onChange={(e) => setSkNumber(e.target.value)}
                    placeholder="400.3.5/001/Disdik-SD/XI/2026"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono font-semibold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Tanggal Penetapan SK
                    </label>
                    <input
                      type="date"
                      value={issuedDate}
                      onChange={(e) => setIssuedDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Berlaku Mulai
                    </label>
                    <input
                      type="date"
                      value={validFrom}
                      onChange={(e) => setValidFrom(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasExpiry}
                      onChange={(e) => setHasExpiry(e.target.checked)}
                    />
                    Memiliki Batas Masa Berlaku (SK Operasional Swasta 3–5 Tahun)
                  </label>
                  {hasExpiry && (
                    <input
                      type="date"
                      value={validUntil}
                      onChange={(e) => setValidUntil(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Pejabat Penandatangan
                  </label>
                  <select
                    value={signatoryId}
                    onChange={(e) => setSignatoryId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
                  >
                    {signatories.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} — {s.jabatan}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-3">
                  <div className="text-xs font-extrabold text-slate-700 uppercase">
                    Rujukan Administratif (Bagian Memperhatikan)
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        No. Surat Permohonan
                      </label>
                      <input
                        value={suratPermohonanNo}
                        onChange={(e) => setSuratPermohonanNo(e.target.value)}
                        placeholder="015/YYS/XI/2026"
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Tgl. Surat Permohonan
                      </label>
                      <input
                        type="date"
                        value={suratPermohonanDate}
                        onChange={(e) => setSuratPermohonanDate(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        No. Berita Acara Visitasi
                      </label>
                      <input
                        value={beritaAcaraNo}
                        onChange={(e) => setBeritaAcaraNo(e.target.value)}
                        placeholder="BA-024/TIM/2026"
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Tgl. Berita Acara Visitasi
                      </label>
                      <input
                        type="date"
                        value={beritaAcaraDate}
                        onChange={(e) => setBeritaAcaraDate(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  </div>

                  {selectedSchool && (
                    <button
                      type="button"
                      onClick={() =>
                        applyTemplateFor({
                          school: selectedSchool,
                          jenis: jenisSk,
                          tipe: tipePermohonan,
                          fromDate: validFrom,
                          untilDate: hasExpiry ? validUntil : null,
                          permohonanNo: suratPermohonanNo,
                          permohonanDate: suratPermohonanDate,
                          baNo: beritaAcaraNo,
                          baDate: beritaAcaraDate,
                          updateDates: false,
                        })
                      }
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#0F2C59] text-xs font-bold py-2 cursor-pointer transition"
                    >
                      <Wand2 className="h-3.5 w-3.5" />
                      Sinkronkan Nomor Permohonan & Masa Berlaku ke Redaksi SK
                    </button>
                  )}
                </div>

                <div className="flex justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    ← Kembali
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="rounded-xl bg-[#0F2C59] hover:bg-[#163B73] text-white text-xs font-bold px-5 py-2.5 cursor-pointer"
                  >
                    Lanjut ke Editor Redaksi →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase text-slate-600">
                    Kustomisasi Redaksi SK (Live Update)
                  </span>
                  {selectedSchool && (
                    <button
                      type="button"
                      onClick={() =>
                        applyTemplateFor({
                          school: selectedSchool,
                          jenis: jenisSk,
                          tipe: tipePermohonan,
                          fromDate: validFrom,
                          untilDate: hasExpiry ? validUntil : null,
                          updateDates: false,
                        })
                      }
                      className="text-[11px] font-bold text-amber-700 hover:underline cursor-pointer"
                    >
                      Reset ke Template Baku
                    </button>
                  )}
                </div>

                {/* Tentang */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Judul Keputusan (TENTANG)
                  </label>
                  <textarea
                    rows={2}
                    value={tentang}
                    onChange={(e) => setTentang(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-xs font-semibold uppercase"
                  />
                </div>

                {/* Menimbang */}
                <ListEditor
                  title="Menimbang (Huruf a, b, c...)"
                  items={menimbang}
                  onChange={setMenimbang}
                />

                {/* Mengingat */}
                <ListEditor
                  title="Mengingat / Dasar Hukum (1, 2, 3...)"
                  items={mengingat}
                  onChange={setMengingat}
                />

                {/* Memperhatikan */}
                <ListEditor
                  title="Memperhatikan"
                  items={memperhatikan}
                  onChange={setMemperhatikan}
                />

                {/* Diktum */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700">
                      Diktum (KESATU, KEDUA, KETIGA...)
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setDiktum([...diktum, { label: "KELIMA", text: "" }])
                      }
                      className="text-[11px] font-bold text-[#0F2C59] hover:underline cursor-pointer"
                    >
                      + Tambah Diktum
                    </button>
                  </div>
                  {diktum.map((d, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <input
                          value={d.label}
                          onChange={(e) => {
                            const next = [...diktum];
                            next[idx] = { ...d, label: e.target.value };
                            setDiktum(next);
                          }}
                          className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-bold w-32"
                        />
                        {diktum.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setDiktum(diktum.filter((_, i) => i !== idx))
                            }
                            className="text-rose-600 hover:text-rose-800 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      <textarea
                        rows={2}
                        value={d.text}
                        onChange={(e) => {
                          const next = [...diktum];
                          next[idx] = { ...d, text: e.target.value };
                          setDiktum(next);
                        }}
                        className="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs"
                      />
                    </div>
                  ))}
                </div>

                {/* Tembusan */}
                <ListEditor
                  title="Tembusan"
                  items={tembusan}
                  onChange={setTembusan}
                />

                <div className="flex justify-start pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    ← Kembali ke Langkah 2
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANE: Live Paper Preview (F4 / A4) */}
        <div className="xl:col-span-7 bg-slate-200/80 flex flex-col">
          {/* Preview Toolbar */}
          <div className="no-print bg-slate-800 text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-amber-300">Pratinjau Kertas:</span>
              <button
                type="button"
                onClick={() => setPaperSize("F4")}
                className={`rounded-md px-2.5 py-1 font-bold cursor-pointer ${
                  paperSize === "F4"
                    ? "bg-amber-500 text-slate-950"
                    : "bg-white/10 hover:bg-white/20"
                }`}
              >
                F4 (215×330mm)
              </button>
              <button
                type="button"
                onClick={() => setPaperSize("A4")}
                className={`rounded-md px-2.5 py-1 font-bold cursor-pointer ${
                  paperSize === "A4"
                    ? "bg-amber-500 text-slate-950"
                    : "bg-white/10 hover:bg-white/20"
                }`}
              >
                A4 (210×297mm)
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.1).toFixed(2))))}
                className="rounded-md bg-white/10 hover:bg-white/20 p-1.5 cursor-pointer"
                title="Perkecil"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="font-mono w-10 text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.05, Number((z + 0.1).toFixed(2))))}
                className="rounded-md bg-white/10 hover:bg-white/20 p-1.5 cursor-pointer"
                title="Perbesar"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="ml-2 inline-flex items-center gap-1.5 rounded-md bg-white text-slate-900 hover:bg-amber-300 font-bold px-3 py-1 cursor-pointer transition"
              >
                <Printer className="h-3.5 w-3.5" />
                Cetak
              </button>
            </div>
          </div>

          {/* Paper Canvas */}
          <div className="flex-1 overflow-auto p-6 print-only-container max-h-[calc(100vh-110px)]">
            <SkPaperPreview data={previewData} scale={zoom} />
          </div>
        </div>
      </div>
    </div>
  );
}

function ListEditor({
  title,
  items,
  onChange,
}: {
  title: string;
  items: string[];
  onChange: (next: string[]) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-slate-700">{title}</label>
        <button
          type="button"
          onClick={() => onChange([...items, ""])}
          className="text-[11px] font-bold text-[#0F2C59] hover:underline cursor-pointer"
        >
          + Tambah Butir
        </button>
      </div>
      {items.map((item, idx) => (
        <div key={idx} className="flex items-start gap-1.5">
          <textarea
            rows={2}
            value={item}
            onChange={(e) => {
              const next = [...items];
              next[idx] = e.target.value;
              onChange(next);
            }}
            className="flex-1 rounded-lg border border-slate-300 p-2 text-xs leading-snug"
          />
          <button
            type="button"
            onClick={() => onChange(items.filter((_, i) => i !== idx))}
            className="mt-1.5 p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

export default function SkBuatPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-slate-500">Memuat SK Builder...</div>
      }
    >
      <SkBuilderContent />
    </Suspense>
  );
}
