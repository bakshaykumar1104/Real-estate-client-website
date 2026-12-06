import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { SessionUser } from "@/types/domain";
import { hasPermission, isStaffRole, type Permission } from "./permissions";

export const SESSION_COOKIE_NAME = "akg_session";

function getSigningSecret(): string {
  if (process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16) {
    return process.env.AUTH_SECRET;
  }
  // Ephemeral deterministic process secret for local dev/demo if AUTH_SECRET isn't provided
  const globalForSecret = globalThis as unknown as { __akgAuthSecret?: string };
  if (!globalForSecret.__akgAuthSecret) {
    globalForSecret.__akgAuthSecret = crypto
      .createHash("sha256")
      .update(`akg-demo-secret:${process.cwd()}`)
      .digest("hex");
  }
  return globalForSecret.__akgAuthSecret;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

interface SessionPayload {
  user: SessionUser;
  exp: number;
}

export function signSessionToken(user: SessionUser, ttlHours = 24 * 7): string {
  const payload: SessionPayload = {
    user,
    exp: Date.now() + ttlHours * 3600 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): SessionUser | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
    if (!parsed.exp || parsed.exp < Date.now() || !parsed.user?.id) {
      return null;
    }
    return parsed.user;
  } catch {
    return null;
  }
}

export async function getCurrentSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function requireStaffSession(permission?: Permission): Promise<
  | { ok: true; user: SessionUser }
  | { ok: false; status: 401 | 403; error: string }
> {
  const user = await getCurrentSessionUser();
  if (!user) {
    return { ok: false, status: 401, error: "Authentication required." };
  }
  if (!isStaffRole(user.role)) {
    return { ok: false, status: 403, error: "Staff privileges required." };
  }
  if (permission && !hasPermission(user.role, permission)) {
    return { ok: false, status: 403, error: `Missing permission: ${permission}` };
  }
  return { ok: true, user };
}
