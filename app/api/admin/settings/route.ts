import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffSession } from "@/lib/auth/session";
import { getWebsiteSettings, updateWebsiteSettings } from "@/lib/db/repository";

export async function GET() {
  const auth = await requireStaffSession("admin:access");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const settings = await getWebsiteSettings();
  return NextResponse.json({ settings });
}

const settingsUpdateSchema = z.object({
  brand_name: z.string().trim().min(2).max(80).optional(),
  brand_full_name: z.string().trim().min(2).max(120).optional(),
  brand_tagline: z.string().trim().max(180).optional(),
  brand_short_description: z.string().trim().max(240).optional(),
  contact_phone: z.string().trim().max(40).optional(),
  whatsapp_number: z.string().trim().max(40).optional(),
  contact_email: z.string().trim().email().optional(),
  office_address: z.string().trim().max(240).optional(),
  instagram_url: z.string().trim().max(240).optional(),
  facebook_url: z.string().trim().max(240).optional(),
  youtube_url: z.string().trim().max(240).optional(),
  rera_registration: z.string().trim().max(120).nullable().optional(),
  hero_headline: z.string().trim().max(160).optional(),
  hero_accent_text: z.string().trim().max(160).optional(),
  hero_description: z.string().trim().max(400).optional(),
  primary_cta: z.string().trim().max(60).optional(),
  secondary_cta: z.string().trim().max(60).optional(),
  meta_pixel_id: z.string().trim().max(80).nullable().optional(),
  ga_measurement_id: z.string().trim().max(80).nullable().optional(),
  enable_demo_banner: z.boolean().optional(),
});

export async function PUT(request: NextRequest) {
  const auth = await requireStaffSession("settings:manage");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
  const parsed = settingsUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid settings." }, { status: 400 });
  }
  const settings = await updateWebsiteSettings(parsed.data, auth.user);
  return NextResponse.json({ settings });
}
