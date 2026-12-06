import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth/session";
import { findUserByEmail, getRuntimeModeInfo } from "@/lib/db/repository";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

const demoEmails = [
  "admin@akgroups-demo.local",
  "manager@akgroups-demo.local",
  "sales@akgroups-demo.local",
  "content@akgroups-demo.local",
  "buyer@akgroups-demo.local",
] as const;

const demoLoginSchema = z.object({ email: z.enum(demoEmails) });

export async function POST(request: NextRequest) {
  if (!getRuntimeModeInfo().isDemoMode) {
    return NextResponse.json({ error: "Demo sign-in is disabled." }, { status: 404 });
  }

  const rate = checkRateLimit(`demo-login:${getClientIp(request.headers)}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many demo sign-in attempts. Retry in ${rate.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  let body: unknown;
  const isFormPost = request.headers.get("content-type")?.includes("application/x-www-form-urlencoded") ||
    request.headers.get("content-type")?.includes("multipart/form-data");
  try {
    body = isFormPost ? Object.fromEntries(await request.formData()) : await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid demo sign-in request." }, { status: 400 });
  }

  const parsed = demoLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Choose one of the available demo accounts." }, { status: 400 });
  }

  const account = await findUserByEmail(parsed.data.email);
  if (!account || !account.active) {
    return NextResponse.json({ error: "This demo account is unavailable." }, { status: 404 });
  }

  const user = {
    id: account.id,
    email: account.email,
    full_name: account.full_name,
    role: account.role,
    preferred_language: account.preferred_language,
  };
  const token = signSessionToken(user);
  const secure = request.nextUrl.protocol === "https:" || request.headers.get("x-forwarded-proto") === "https";
  const wantsHtml = isFormPost && request.headers.get("accept")?.includes("text/html");
  const response = wantsHtml
    ? NextResponse.redirect(new URL(account.role === "customer" ? "/favorites" : "/admin", request.url), 303)
    : NextResponse.json({ user });
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
