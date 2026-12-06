import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword, requireStaffSession } from "@/lib/auth/session";
import {
  createStaffUserAdmin,
  findUserByEmail,
  listUsersAdmin,
  updateUserRoleOrStatusAdmin,
} from "@/lib/db/repository";

export async function GET() {
  const auth = await requireStaffSession("team:manage");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const users = await listUsersAdmin();
  return NextResponse.json({ users });
}

const createStaffSchema = z.object({
  full_name: z.string().trim().min(2, "Full name is required.").max(120),
  email: z.string().trim().email("Enter a valid email address."),
  role: z.enum(["admin", "sales_executive", "content_manager"]),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export async function POST(request: NextRequest) {
  const auth = await requireStaffSession("team:manage");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const body = await request.json().catch(() => null);
  const parsed = createStaffSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid staff details." },
      { status: 400 }
    );
  }
  const existing = await findUserByEmail(parsed.data.email);
  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }
  const user = await createStaffUserAdmin(
    {
      email: parsed.data.email,
      full_name: parsed.data.full_name,
      role: parsed.data.role,
      password_hash: hashPassword(parsed.data.password),
    },
    auth.user
  );
  return NextResponse.json({ user }, { status: 201 });
}

const patchUserSchema = z.object({
  id: z.string(),
  role: z.enum(["super_admin", "admin", "sales_executive", "content_manager", "customer"]).optional(),
  active: z.boolean().optional(),
});

export async function PATCH(request: NextRequest) {
  const auth = await requireStaffSession("team:manage");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const body = await request.json().catch(() => null);
  const parsed = patchUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid team update request." }, { status: 400 });
  }
  const updated = await updateUserRoleOrStatusAdmin(parsed.data.id, parsed.data, auth.user);
  if (!updated) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }
  return NextResponse.json({ user: updated });
}
