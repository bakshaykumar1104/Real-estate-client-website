import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSessionUser } from "@/lib/auth/session";
import { getCustomerPortalData, updateCustomerSavedState } from "@/lib/db/repository";

export async function GET() {
  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to sync saved items." }, { status: 401 });
  }
  const data = await getCustomerPortalData(user.id);
  return NextResponse.json(data);
}

const syncSchema = z.object({
  favorite_property_ids: z.array(z.string()).max(100).optional(),
  saved_searches: z
    .array(
      z.object({
        id: z.string(),
        label: z.string().max(160),
        query_string: z.string().max(400),
        created_at: z.string(),
      })
    )
    .max(30)
    .optional(),
  notifications_enabled: z.boolean().optional(),
});

export async function PUT(request: NextRequest) {
  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  try {
    const body = await request.json();
    const parsed = syncSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid saved state." }, { status: 400 });
    }
    const updated = await updateCustomerSavedState(user.id, parsed.data);
    return NextResponse.json({ saved: updated });
  } catch {
    return NextResponse.json({ error: "Malformed request." }, { status: 400 });
  }
}
