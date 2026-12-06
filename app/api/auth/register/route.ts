import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword, SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth/session";
import { createCustomerUser, findUserByEmail } from "@/lib/db/repository";
import { createSupabaseServiceClient, isSupabaseConfigured } from "@/lib/db/supabase-client";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { indianPhoneRegex, sanitizeText } from "@/lib/validation/schemas";
import type { SessionUser } from "@/types/domain";

const registerSchema = z.object({
  full_name: z.string().trim().min(2).max(120).transform(sanitizeText),
  email: z.string().trim().email(),
  phone: z.string().trim().regex(indianPhoneRegex, "Enter a valid 10-digit Indian mobile number.").optional().or(z.literal("")),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rate = checkRateLimit(`register:${ip}`, 8, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ error: "Too many registrations. Please wait." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid registration fields." },
      { status: 400 }
    );
  }

  let sessionUser: SessionUser | null = null;
  const normalizedEmail = parsed.data.email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const service = createSupabaseServiceClient();
    if (!service) {
      return NextResponse.json({ error: "Registration service unavailable." }, { status: 503 });
    }
    const { data: existingProfile } = await service
      .from("profiles")
      .select("id")
      .eq("email", normalizedEmail)
      .maybeSingle();

    if (existingProfile) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const { data: createdAuth, error: authErr } = await service.auth.admin.createUser({
      email: normalizedEmail,
      password: parsed.data.password,
      email_confirm: true,
      user_metadata: { full_name: parsed.data.full_name },
    });
    if (authErr || !createdAuth.user) {
      return NextResponse.json(
        { error: authErr?.message || "Unable to create account." },
        { status: 400 }
      );
    }

    const { data: profile, error: profErr } = await service
      .from("profiles")
      .insert({
        auth_user_id: createdAuth.user.id,
        email: normalizedEmail,
        full_name: parsed.data.full_name,
        phone: parsed.data.phone || null,
        role_id: "customer",
        preferred_language: "en",
        active: true,
      })
      .select("id, email, full_name, role_id, preferred_language")
      .single();

    if (profErr || !profile) {
      return NextResponse.json({ error: "Failed to initialize user profile." }, { status: 500 });
    }

    sessionUser = {
      id: profile.id,
      email: profile.email,
      full_name: profile.full_name,
      role: "customer",
      preferred_language: "en",
    };
  } else {
    const existing = await findUserByEmail(normalizedEmail);
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const account = await createCustomerUser({
      email: normalizedEmail,
      full_name: parsed.data.full_name,
      phone: parsed.data.phone || undefined,
      password_hash: hashPassword(parsed.data.password),
    });

    sessionUser = {
      id: account.id,
      email: account.email,
      full_name: account.full_name,
      role: account.role,
      preferred_language: account.preferred_language,
    };
  }

  const token = signSessionToken(sessionUser);
  const isHttps =
    request.nextUrl.protocol === "https:" ||
    request.headers.get("x-forwarded-proto") === "https";
  const response = NextResponse.json({ user: sessionUser }, { status: 201 });
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
