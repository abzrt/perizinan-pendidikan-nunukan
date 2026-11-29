import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CheckCircle2, XCircle, LogIn } from "lucide-react";

export default async function VerifikasiEmailPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  const user = await prisma.user.findUnique({
    where: { verificationToken: token },
  });

  let status: "success" | "expired" | "invalid" = "invalid";
  let userEmail = "";

  if (user) {
    if (user.verificationExpires && user.verificationExpires < new Date()) {
      status = "expired";
    } else {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          emailVerified: true,
          isActive: true,
          verificationToken: null,
          verificationExpires: null,
        },
      });
      status = "success";
      userEmail = user.email;
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#091B38] via-[#0F2C59] to-[#163B73] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
        <div
          className={`px-7 py-6 text-white flex items-center gap-3.5 ${
            status === "success" ? "bg-emerald-700" : "bg-rose-700"
          }`}
        >
          <div className="h-12 w-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
            {status === "success" ? (
              <CheckCircle2 className="h-7 w-7" />
            ) : (
              <XCircle className="h-7 w-7" />
            )}
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider opacity-90">
              SIPEN-NUNUKAN • Verifikasi Email
            </div>
            <h1 className="text-lg font-extrabold mt-0.5">
              {status === "success"
                ? "Akun Berhasil Diaktifkan"
                : status === "expired"
                ? "Tautan Verifikasi Kedaluwarsa"
                : "Tautan Verifikasi Tidak Valid"}
            </h1>
          </div>
        </div>

        <div className="p-7 space-y-5 text-sm text-slate-600">
          {status === "success" ? (
            <>
              <p className="leading-relaxed">
                Email <strong className="text-slate-900">{userEmail}</strong> telah
                berhasil diverifikasi. Akun pemohon Anda sekarang aktif dan dapat
                digunakan untuk login serta mengajukan SK perizinan pendidikan.
              </p>
              <Link
                href="/login-pemohon"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F2C59] hover:bg-[#163B73] text-white font-bold text-sm py-3 shadow transition"
              >
                <LogIn className="h-4 w-4 text-amber-400" />
                Masuk ke Portal Pemohon
              </Link>
            </>
          ) : (
            <>
              <p className="leading-relaxed">
                {status === "expired"
                  ? "Tautan verifikasi email ini sudah melewati batas waktu 24 jam."
                  : "Tautan verifikasi tidak ditemukan atau akun Anda sudah pernah diverifikasi sebelumnya."}
              </p>
              <Link
                href="/login-pemohon"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-sm py-3 transition"
              >
                Kembali ke Halaman Login Pemohon
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
