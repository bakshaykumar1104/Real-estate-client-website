import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { recordAnalyticsEvent } from "@/lib/db/repository";

const analyticsSchema = z.object({
  event_name: z.enum([
    "property_view",
    "enquiry_submitted",
    "whatsapp_click",
    "site_visit_requested",
    "search_performed",
  ]),
  property_id: z.string().nullable().optional(),
  path: z.string().max(300).default("/"),
  utm_source: z.string().max(100).nullable().optional(),
  utm_medium: z.string().max(100).nullable().optional(),
  utm_campaign: z.string().max(120).nullable().optional(),
  metadata: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional().default({}),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = analyticsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid event payload." }, { status: 400 });
    }
    await recordAnalyticsEvent({
      event_name: parsed.data.event_name,
      property_id: parsed.data.property_id ?? null,
      path: parsed.data.path,
      utm_source: parsed.data.utm_source ?? null,
      utm_medium: parsed.data.utm_medium ?? null,
      utm_campaign: parsed.data.utm_campaign ?? null,
      metadata: parsed.data.metadata,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Malformed request." }, { status: 400 });
  }
}
