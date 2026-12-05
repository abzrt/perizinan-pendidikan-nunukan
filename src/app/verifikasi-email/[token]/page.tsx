import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CheckCircle2, XCircle, LogIn } from "lucide-react";

export const dynamic = "force-dynamic";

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
    <div className="min-h-screen bg-[#F4F5F7] text-[#111315] flex items-center justify-center p-6">
      <div className="w-full max-w-md sentinel-card overflow-hidden">
        <div
          className={`px-7 py-6 flex items-center gap-3.5 ${
            status === "success"
              ? "bg-[#C7F464] text-[#1A2E05]"
              : "bg-rose-100 text-rose-900"
          }`}
        >
          <div className="h-11 w-11 rounded-2xl bg-white/60 flex items-center justify-center shrink-0">
            {status === "success" ? (
              <CheckCircle2 className="h-6 w-6" />
            ) : (
              <XCircle className="h-6 w-6" />
            )}
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider opacity-80">
              SI-PENDIK • Verifikasi Email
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

        <div className="p-7 space-y-5 text-sm text-[#4B5563]">
          {status === "success" ? (
            <>
              <p className="leading-relaxed">
                Email <strong className="text-[#111315]">{userEmail}</strong> telah
                berhasil diverifikasi. Akun pemohon Anda sekarang aktif dan dapat
                digunakan untuk login serta mengajukan SK perizinan pendidikan.
              </p>
              <Link
                href="/login-pemohon"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#111315] hover:bg-[#272A30] text-white font-bold text-sm py-3 shadow-xs transition"
              >
                <LogIn className="h-4 w-4 text-[#C7F464]" />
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
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#111315] hover:bg-[#272A30] text-white font-bold text-sm py-3 transition"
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
