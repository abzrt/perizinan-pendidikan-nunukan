import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  try {
    const body = await req.json();
    const template = await prisma.skTemplate.update({
      where: { id },
      data: {
        titleTemplate: body.titleTemplate,
        classificationCode: body.classificationCode,
        bidangCode: body.bidangCode,
        validityYears: Number(body.validityYears || 0),
        menimbangJson:
          typeof body.menimbang === "string"
            ? body.menimbang
            : JSON.stringify(body.menimbang || []),
        mengingatJson:
          typeof body.mengingat === "string"
            ? body.mengingat
            : JSON.stringify(body.mengingat || []),
        diktumJson:
          typeof body.diktum === "string"
            ? body.diktum
            : JSON.stringify(body.diktum || []),
        tembusanJson:
          typeof body.tembusan === "string"
            ? body.tembusan
            : JSON.stringify(body.tembusan || []),
      },
    });
    return NextResponse.json({ template });
  } catch (err) {
    console.error("Update template error:", err);
    return NextResponse.json({ error: "Gagal memperbarui template SK." }, { status: 500 });
  }
}
