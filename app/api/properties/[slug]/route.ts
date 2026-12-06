import { NextRequest, NextResponse } from "next/server";
import { getPublicPropertyBySlug, recordAnalyticsEvent } from "@/lib/db/repository";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const property = await getPublicPropertyBySlug(slug);
  if (!property) {
    return NextResponse.json({ error: "Property not found." }, { status: 404 });
  }
  await recordAnalyticsEvent({
    event_name: "property_view",
    property_id: property.id,
    path: `/property/${property.slug}`,
    utm_source: null,
    utm_medium: null,
    utm_campaign: null,
    metadata: { category: property.category },
  });
  return NextResponse.json({ property });
}
