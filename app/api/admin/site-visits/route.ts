import { NextResponse } from "next/server";
import { requireStaffSession } from "@/lib/auth/session";
import { listSiteVisitsAdmin } from "@/lib/db/repository";

export async function GET() {
  const auth = await requireStaffSession("visits:read");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const visits = await listSiteVisitsAdmin();
  return NextResponse.json({ visits });
}
