import { NextResponse } from "next/server";
import { requireStaffSession } from "@/lib/auth/session";
import { listAuditLogsAdmin } from "@/lib/db/repository";

export async function GET() {
  const auth = await requireStaffSession("audit:read");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const logs = await listAuditLogsAdmin();
  return NextResponse.json({ logs });
}
