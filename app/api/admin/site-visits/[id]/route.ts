import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffSession } from "@/lib/auth/session";
import { updateSiteVisitAdmin } from "@/lib/db/repository";

const visitUpdateSchema = z.object({
  status: z.enum(["pending", "confirmed", "rescheduled", "completed", "cancelled"]).optional(),
  preferred_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  preferred_time: z.string().max(60).optional(),
  assigned_staff_id: z.string().nullable().optional(),
  internal_notes: z.string().max(1000).optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffSession("visits:manage");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
  const parsed = visitUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid site visit update fields." }, { status: 400 });
  }
  const updated = await updateSiteVisitAdmin(id, parsed.data, auth.user);
  if (!updated) {
    return NextResponse.json({ error: "Site visit not found." }, { status: 404 });
  }
  return NextResponse.json({ visit: updated });
}
