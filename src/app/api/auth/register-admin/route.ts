import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Pendaftaran admin baru dinonaktifkan." },
    { status: 403 }
  );
}
