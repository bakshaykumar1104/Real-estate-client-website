import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { SESSION_COOKIE_NAME, signSessionToken, verifyPassword } from "@/lib/auth/session";
import { findUserByEmail } from "@/lib/db/repository";
import {
  createSupabaseAnonClient,
  createSupabaseServiceClient,
  isSupabaseConfigured,
} from "@/lib/db/supabase-client";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import type { SessionUser, UserRole } from "@/types/domain";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Enter your password."),
});

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rate = checkRateLimit(`login:${ip}`, 15, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many login attempts. Retry in ${rate.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid login payload." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid credentials." }, { status: 400 });
  }

  let sessionUser: SessionUser | null = null;

  if (isSupabaseConfigured()) {
    const anon = createSupabaseAnonClient();
    const service = createSupabaseServiceClient();
    if (anon && service) {
      const { data: authData, error: authError } = await anon.auth.signInWithPassword({
        email: parsed.data.email.trim().toLowerCase(),
        password: parsed.data.password,
      });
      if (!authError && authData.user) {
        const { data: profile } = await service
          .from("profiles")
          .select("id, email, full_name, role_id, preferred_language, active")
          .eq("email", parsed.data.email.trim().toLowerCase())
          .maybeSingle();

        if (profile && profile.active) {
          sessionUser = {
            id: profile.id,
            email: profile.email,
            full_name: profile.full_name,
            role: profile.role_id as UserRole,
            preferred_language: profile.preferred_language === "te" ? "te" : "en",
          };
        }
      }
    }
  } else {
    const account = await findUserByEmail(parsed.data.email);
    if (account && account.active && verifyPassword(parsed.data.password, account.password_hash)) {
      sessionUser = {
        id: account.id,
        email: account.email,
        full_name: account.full_name,
        role: account.role,
        preferred_language: account.preferred_language,
      };
    }
  }

  if (!sessionUser) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const token = signSessionToken(sessionUser);
  const isHttps =
    request.nextUrl.protocol === "https:" ||
    request.headers.get("x-forwarded-proto") === "https";
  const response = NextResponse.json({ user: sessionUser });
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
