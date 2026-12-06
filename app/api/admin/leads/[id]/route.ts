import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { hasPermission } from "@/lib/auth/permissions";
import { requireStaffSession } from "@/lib/auth/session";
import { updateLeadAdmin } from "@/lib/db/repository";

const updateLeadSchema = z.object({
  stage: z
    .enum([
      "new",
      "contacted",
      "qualified",
      "site_visit_scheduled",
      "site_visit_completed",
      "negotiation",
      "converted",
      "lost",
    ])
    .optional(),
  assigned_to_user_id: z.string().nullable().optional(),
  follow_up_date: z.string().nullable().optional(),
  internal_notes: z.string().max(2000).optional(),
  note_to_log: z.string().max(1000).optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffSession("leads:update");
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
  const parsed = updateLeadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid lead update payload." }, { status: 400 });
  }
  if (
    parsed.data.assigned_to_user_id !== undefined &&
    !hasPermission(auth.user.role, "leads:assign")
  ) {
    return NextResponse.json({ error: "Lead assignment permission required." }, { status: 403 });
  }

  const updated = await updateLeadAdmin(id, parsed.data, auth.user);
  if (!updated) {
    return NextResponse.json({ error: "Lead not found." }, { status: 404 });
  }
  return NextResponse.json({ lead: updated });
}
