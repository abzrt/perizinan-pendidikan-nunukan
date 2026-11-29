import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

export const SESSION_COOKIE_NAME = "sipen_nunukan_session";

const secretKey = new TextEncoder().encode(
  process.env.AUTH_SECRET || "sipen-nunukan-secret-key-2026-dinas-pendidikan-kab-nunukan"
);

export interface SessionUser {
  id: string;
  name: string;
  nip: string;
  email: string;
  role: string;
  scopeJenjang: string;
}

export async function createSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT({
    id: user.id,
    name: user.name,
    nip: user.nip,
    email: user.email,
    role: user.role,
    scopeJenjang: user.scopeJenjang,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey);
}

export async function verifySessionToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey);
    return {
      id: String(payload.id),
      name: String(payload.name),
      nip: String(payload.nip || ""),
      email: String(payload.email),
      role: String(payload.role),
      scopeJenjang: String(payload.scopeJenjang || "ALL"),
    };
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const decoded = await verifySessionToken(token);
  if (!decoded) return null;

  const dbUser = await prisma.user.findUnique({
    where: { id: decoded.id },
    select: { id: true, name: true, nip: true, email: true, role: true, scopeJenjang: true, isActive: true },
  });

  if (!dbUser || !dbUser.isActive) return null;

  return {
    id: dbUser.id,
    name: dbUser.name,
    nip: dbUser.nip,
    email: dbUser.email,
    role: dbUser.role,
    scopeJenjang: dbUser.scopeJenjang,
  };
}

export function canEditSk(role: string): boolean {
  return ["SUPER_ADMIN", "OPERATOR", "VERIFIKATOR"].includes(role);
}

export function canVerifySk(role: string): boolean {
  return ["SUPER_ADMIN", "VERIFIKATOR"].includes(role);
}

export function canApproveSk(role: string): boolean {
  return ["SUPER_ADMIN", "PIMPINAN"].includes(role);
}

export function canManageSettings(role: string): boolean {
  return role === "SUPER_ADMIN";
}
