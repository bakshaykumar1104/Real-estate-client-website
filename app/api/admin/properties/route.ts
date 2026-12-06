import { NextRequest, NextResponse } from "next/server";
import { hasPermission } from "@/lib/auth/permissions";
import { requireStaffSession } from "@/lib/auth/session";
import { createAdminProperty, listAllPropertiesAdmin } from "@/lib/db/repository";
import { propertyUpsertSchema } from "@/lib/validation/schemas";

export async function GET() {
  const auth = await requireStaffSession("admin:access");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const properties = await listAllPropertiesAdmin();
  const canSeePrivate = hasPermission(auth.user.role, "properties:read_private");
  const safeList = canSeePrivate
    ? properties
    : properties.map((p) => ({
        ...p,
        owner_name: null,
        owner_phone: null,
        owner_email: null,
        internal_notes: null,
      }));
  return NextResponse.json({ properties: safeList });
}

export async function POST(request: NextRequest) {
  const auth = await requireStaffSession("properties:create");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = propertyUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid property fields.", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const targetStatus =
    data.status !== "draft" && !hasPermission(auth.user.role, "properties:publish")
      ? "draft"
      : data.status;

  const created = await createAdminProperty(
    {
      ...data,
      status: targetStatus,
      price_inr: data.is_price_on_request ? data.price_inr ?? null : data.price_inr ?? 0,
      bedrooms: data.bedrooms ?? null,
      bathrooms: data.bathrooms ?? null,
      built_up_area_sqft: data.built_up_area_sqft ?? null,
      carpet_area_sqft: data.carpet_area_sqft ?? null,
      plot_area_sqyd: data.plot_area_sqyd ?? null,
      facing: data.facing ?? null,
      floor_number: data.floor_number ?? null,
      total_floors: data.total_floors ?? null,
      construction_year: data.construction_year ?? null,
      approval_info: data.approval_info ?? null,
      virtual_tour_url: data.virtual_tour_url ?? null,
      project_id: data.project_id ?? null,
      owner_name: data.owner_name ?? null,
      owner_phone: data.owner_phone ?? null,
      owner_email: data.owner_email ?? null,
      internal_notes: data.internal_notes ?? null,
    },
    auth.user
  );

  return NextResponse.json({ property: created }, { status: 201 });
}
