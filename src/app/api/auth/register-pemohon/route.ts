import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { sendVerificationEmail } from "@/lib/mailer";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const phone = String(body.phone || "").trim();

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Nama lengkap, email, dan kata sandi wajib diisi." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Kata sandi minimal 6 karakter." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing && existing.emailVerified) {
      return NextResponse.json(
        { error: "Email sudah terdaftar. Silakan masuk menggunakan akun Anda." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const verificationToken = crypto.randomBytes(32).toString("hex");
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 jam

    if (existing && !existing.emailVerified) {
      await prisma.user.update({
        where: { id: existing.id },
        data: {
          name,
          nip: phone,
          passwordHash,
          verificationToken,
          verificationExpires,
        },
      });
    } else {
      await prisma.user.create({
        data: {
          name,
          email,
          nip: phone,
          passwordHash,
          role: "PEMOHON",
          scopeJenjang: "ALL",
          isActive: false,
          emailVerified: false,
          verificationToken,
          verificationExpires,
        },
      });
    }

    const reqHost =
      req.headers.get("x-forwarded-host") || req.headers.get("host");
    const reqProto = req.headers.get("x-forwarded-proto") || "https";
    const origin = reqHost
      ? `${reqProto}://${reqHost}`
      : (process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin).trim().replace(/^"|"$/g, "");
    const verifyUrl = `${origin.replace(/\/$/, "")}/verifikasi-email/${verificationToken}`;

    const mailRes = await sendVerificationEmail({
      to: email,
      name,
      verifyUrl,
    });

    return NextResponse.json(
      {
        ok: true,
        emailSent: mailRes.sent,
        message: mailRes.sent
          ? `Tautan verifikasi telah dikirim ke ${email}. Silakan cek Kotak Masuk (atau folder Spam / Promosi jika belum muncul) untuk mengaktifkan akun sebelum login.`
          : `Akun berhasil didaftarkan. Klik tautan verifikasi di bawah untuk mengaktifkan akun Anda (konfigurasikan SMTP di .env untuk pengiriman email otomatis).`,
        previewVerifyUrl: mailRes.sent ? undefined : verifyUrl,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register pemohon error:", err);
    return NextResponse.json(
      { error: "Gagal mendaftarkan akun pemohon." },
      { status: 500 }
    );
  }
}
