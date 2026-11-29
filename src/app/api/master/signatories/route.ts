import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const signatories = await prisma.signatory.findMany({
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ signatories });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    if (body.isDefault) {
      await prisma.signatory.updateMany({ data: { isDefault: false } });
    }
    const signatory = await prisma.signatory.create({
      data: {
        name: body.name,
        nip: body.nip,
        pangkatGolongan: body.pangkatGolongan,
        jabatan: body.jabatan,
        isDefault: Boolean(body.isDefault),
        isActive: true,
      },
    });
    return NextResponse.json({ signatory }, { status: 201 });
  } catch (err) {
    console.error("Create signatory error:", err);
    return NextResponse.json({ error: "Gagal menambah pejabat penandatangan." }, { status: 500 });
  }
}
