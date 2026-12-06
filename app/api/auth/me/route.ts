import { NextResponse } from "next/server";
import { getCurrentSessionUser } from "@/lib/auth/session";
import { getRuntimeModeInfo } from "@/lib/db/repository";

export async function GET() {
  const user = await getCurrentSessionUser();
  const runtime = getRuntimeModeInfo();
  return NextResponse.json({ user, mode: runtime.mode, isDemoMode: runtime.isDemoMode });
}
