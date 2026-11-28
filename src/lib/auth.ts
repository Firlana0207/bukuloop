import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

const COOKIE_NAME = "bukuloop_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function getSessionSecret(): string {
  return (
    process.env.JWT_SECRET ||
    process.env.SESSION_SECRET ||
    "bukuloop-secure-fallback-secret-key-2026-production"
  );
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function isValidIndonesianAcademicEmail(email: string): boolean {
  return /^[^\s@]+@([a-z0-9-]+\.)+ac\.id$/i.test(email.trim());
}

export function normalizeWhatsApp(phone?: string | null): string | null {
  if (!phone) return null;
  let cleaned = phone.replace(/[^\d+]/g, "").trim();
  if (!cleaned) return null;
  if (cleaned.startsWith("+")) {
    cleaned = cleaned.substring(1);
  }
  if (cleaned.startsWith("08")) {
    cleaned = "628" + cleaned.substring(2);
  } else if (cleaned.startsWith("8")) {
    cleaned = "62" + cleaned;
  }
  return cleaned;
}
export function extractCampusDomain(email: string): string {
  const domainPart = email.trim().toLowerCase().split("@")[1] ?? "";
  const parts = domainPart.split(".");
  if (parts.length >= 3 && parts[parts.length - 2] === "ac" && parts[parts.length - 1] === "id") {
    return parts.slice(-3).join(".");
  }
  return domainPart;
}

export function inferCampusNameFromDomain(domain: string): {
  name: string;
  shortName: string;
} {
  const known: Record<string, { name: string; shortName: string }> = {
    "undip.ac.id": { name: "Universitas Diponegoro", shortName: "UNDIP" },
    "ui.ac.id": { name: "Universitas Indonesia", shortName: "UI" },
    "itb.ac.id": { name: "Institut Teknologi Bandung", shortName: "ITB" },
    "ub.ac.id": { name: "Universitas Brawijaya", shortName: "UB" },
    "ugm.ac.id": { name: "Universitas Gadjah Mada", shortName: "UGM" },
    "its.ac.id": { name: "Institut Teknologi Sepuluh Nopember", shortName: "ITS" },
    "unpad.ac.id": { name: "Universitas Padjadjaran", shortName: "UNPAD" },
    "ipb.ac.id": { name: "IPB University", shortName: "IPB" },
    "unair.ac.id": { name: "Universitas Airlangga", shortName: "UNAIR" },
    "binus.ac.id": { name: "Universitas Bina Nusantara", shortName: "BINUS" },
  };
  if (known[domain]) return known[domain];
  const slug = domain.split(".")[0] || "kampus";
  return {
    name: `Kampus ${slug.toUpperCase()}`,
    shortName: slug.toUpperCase(),
  };
}

interface SessionPayload {
  userId: string;
  exp: number;
}

function signPayload(payload: SessionPayload): string {
  const data = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}

function verifyToken(token: string): SessionPayload | null {
  const [data, sig] = token.split(".");
  if (!data || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(data)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(data, "base64url").toString("utf8")
    ) as SessionPayload;
    if (!parsed.userId || typeof parsed.exp !== "number") return null;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function setSessionCookie(userId: string): Promise<void> {
  const token = signPayload({
    userId,
    exp: Date.now() + SESSION_TTL_MS,
  });
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
}

export async function clearSessionCookie(): Promise<void> {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getSessionUser() {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      name: true,
      email: true,
      faculty: true,
      major: true,
      semester: true,
      whatsapp: true,
      isVerified: true,
      demoRole: true,
      campusId: true,
      campus: {
        select: {
          id: true,
          name: true,
          shortName: true,
          emailDomain: true,
          city: true,
        },
      },
    },
  });

  return user;
}

export type SessionUser = NonNullable<Awaited<ReturnType<typeof getSessionUser>>>;
