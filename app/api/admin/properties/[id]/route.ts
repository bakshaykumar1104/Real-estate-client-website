import { NextRequest, NextResponse } from "next/server";
import { hasPermission } from "@/lib/auth/permissions";
import { requireStaffSession } from "@/lib/auth/session";
import {
  duplicateAdminProperty,
  getAdminPropertyById,
  updateAdminProperty,
} from "@/lib/db/repository";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffSession("properties:edit");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id } = await context.params;
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (body.status === "published" || body.status === "available") {
    if (!hasPermission(auth.user.role, "properties:publish")) {
      return NextResponse.json({ error: "Publish permission required." }, { status: 403 });
    }
  }
  if (body.status === "archived" && !hasPermission(auth.user.role, "properties:archive")) {
    return NextResponse.json({ error: "Archive permission required." }, { status: 403 });
  }

  const existing = await getAdminPropertyById(id);
  if (!existing) {
    return NextResponse.json({ error: "Property not found." }, { status: 404 });
  }

  const updated = await updateAdminProperty(id, body, auth.user);
  return NextResponse.json({ property: updated });
}

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffSession("properties:create");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id } = await context.params;
  const duplicated = await duplicateAdminProperty(id, auth.user);
  if (!duplicated) {
    return NextResponse.json({ error: "Source property not found." }, { status: 404 });
  }
  return NextResponse.json({ property: duplicated }, { status: 201 });
}
