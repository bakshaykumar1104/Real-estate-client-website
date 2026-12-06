import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffSession } from "@/lib/auth/session";
import { reviewOwnerSubmissionAdmin } from "@/lib/db/repository";

const reviewSchema = z.object({
  action: z.enum(["approve_to_draft", "reject", "mark_approved"]),
  moderator_notes: z.string().max(1000).optional().default(""),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffSession("submissions:review");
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
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid moderation action." }, { status: 400 });
  }
  const res = await reviewOwnerSubmissionAdmin(
    id,
    parsed.data.action,
    parsed.data.moderator_notes,
    auth.user
  );
  if (!res) {
    return NextResponse.json({ error: "Submission not found." }, { status: 404 });
  }
  return NextResponse.json(res);
}
