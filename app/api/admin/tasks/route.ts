import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffSession } from "@/lib/auth/session";
import { createOrUpdateTaskAdmin, listFollowUpTasksAdmin } from "@/lib/db/repository";

export async function GET() {
  const auth = await requireStaffSession("leads:read");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const tasks = await listFollowUpTasksAdmin();
  return NextResponse.json({ tasks });
}

const taskSchema = z.object({
  id: z.string().optional(),
  lead_id: z.string().nullable().optional(),
  title: z.string().trim().min(2).max(200).optional(),
  due_date: z.string().optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  status: z.enum(["pending", "in_progress", "completed"]).optional(),
  assigned_to_user_id: z.string().nullable().optional(),
});

export async function POST(request: NextRequest) {
  const auth = await requireStaffSession("leads:update");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const body = await request.json().catch(() => null);
  const parsed = taskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid task payload." }, { status: 400 });
  }
  const task = await createOrUpdateTaskAdmin(parsed.data, auth.user);
  return NextResponse.json({ task }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireStaffSession("leads:update");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const body = await request.json().catch(() => null);
  const parsed = taskSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: "Task ID and valid fields required." }, { status: 400 });
  }
  const task = await createOrUpdateTaskAdmin(parsed.data, auth.user);
  return NextResponse.json({ task });
}
