import { NextResponse } from "next/server";
import { getRuntimeModeInfo } from "@/lib/db/repository";

export async function GET() {
  const runtime = getRuntimeModeInfo();
  return NextResponse.json({
    ok: true,
    mode: runtime.mode,
    isDemoMode: runtime.isDemoMode,
    timestamp: new Date().toISOString(),
  });
}
