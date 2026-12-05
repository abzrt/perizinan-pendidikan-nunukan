import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password, portal } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email dan kata sandi wajib diisi." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: String(email).trim().toLowerCase() },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Akun tidak ditemukan atau tidak aktif." },
        { status: 401 }
      );
    }

    if (user.role === "PEMOHON" && !user.emailVerified) {
      return NextResponse.json(
        {
          error:
            "Email Anda belum diverifikasi. Silakan klik link verifikasi yang dikirim ke email Anda terlebih dahulu.",
        },
        { status: 403 }
      );
    }

    if (!user.isActive) {
      return NextResponse.json(
        { error: "Akun tidak ditemukan atau tidak aktif." },
        { status: 401 }
      );
    }

    if (portal === "PEGAWAI" && user.role === "PEMOHON") {
      return NextResponse.json(
        { error: "Akun ini adalah akun Pemohon. Silakan masuk melalui halaman Login Pemohon." },
        { status: 403 }
      );
    }

    if (portal === "PEMOHON" && user.role !== "PEMOHON") {
      return NextResponse.json(
        { error: "Akun ini adalah akun Pegawai/Admin Dinas. Silakan masuk melalui tombol Login Pegawai / Admin." },
        { status: 403 }
      );
    }

    const valid = await bcrypt.compare(String(password), user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Email atau kata sandi salah." },
        { status: 401 }
      );
    }

    const sessionUser = {
      id: user.id,
      name: user.name,
      nip: user.nip,
      email: user.email,
      role: user.role,
      scopeJenjang: user.scopeJenjang,
    };

    const token = await createSessionToken(sessionUser);
    const res = NextResponse.json({ user: sessionUser });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Gagal memproses login." }, { status: 500 });
  }
}
