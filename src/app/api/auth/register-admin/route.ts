import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const nip = String(body.nip || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const inviteCode = String(body.inviteCode || "").trim();

    if (!name || !email || !password || !inviteCode) {
      return NextResponse.json(
        { error: "Nama lengkap, email, kata sandi, dan kode registrasi admin wajib diisi." },
        { status: 400 }
      );
    }

    const expectedCode = (
      process.env.ADMIN_REGISTER_CODE || "DISDIK-NUNUKAN-2026"
    ).trim();
    if (inviteCode !== expectedCode) {
      return NextResponse.json(
        { error: "Kode registrasi admin tidak valid." },
        { status: 403 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Kata sandi minimal 6 karakter." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "Email sudah terdaftar. Silakan masuk menggunakan akun Anda." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.user.create({
      data: {
        name,
        nip,
        email,
        passwordHash,
        role: "SUPER_ADMIN",
        scopeJenjang: "ALL",
        isActive: true,
        emailVerified: true,
      },
    });

    return NextResponse.json(
      { ok: true, message: "Akun admin berhasil didaftarkan. Silakan masuk." },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register admin error:", err);
    return NextResponse.json(
      { error: "Gagal mendaftarkan akun admin." },
      { status: 500 }
    );
  }
}
