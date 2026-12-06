import { NextRequest, NextResponse } from "next/server";
import { requireStaffSession } from "@/lib/auth/session";
import { getAdminOverviewMetrics } from "@/lib/db/repository";

export async function GET(request: NextRequest) {
  const auth = await requireStaffSession("analytics:read");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const days = Number(request.nextUrl.searchParams.get("days")) || 30;
  const metrics = await getAdminOverviewMetrics(Math.max(1, Math.min(365, days)));
  return NextResponse.json({ metrics });
}
