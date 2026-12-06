import { NextResponse } from "next/server";
import { requireStaffSession } from "@/lib/auth/session";
import { listOwnerSubmissionsAdmin } from "@/lib/db/repository";

export async function GET() {
  const auth = await requireStaffSession("submissions:review");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const submissions = await listOwnerSubmissionsAdmin();
  return NextResponse.json({ submissions });
}
