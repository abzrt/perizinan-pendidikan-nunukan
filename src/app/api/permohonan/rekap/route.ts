import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const pemohonAccounts = await prisma.user.findMany({
    where: { role: "PEMOHON" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      nip: true, // menyimpan nomor HP/WA pemohon saat registrasi
      emailVerified: true,
      isActive: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ pemohonAccounts });
}
