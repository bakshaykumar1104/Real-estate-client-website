import { NextRequest, NextResponse } from "next/server";
import { getCurrentSessionUser } from "@/lib/auth/session";
import { createSiteVisitRequest, getRuntimeModeInfo } from "@/lib/db/repository";
import { checkRateLimit, getClientIp, isDuplicateSubmission } from "@/lib/security/rate-limit";
import { siteVisitInputSchema } from "@/lib/validation/schemas";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rate = checkRateLimit(`visit:${ip}`, 8, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many site visit requests. Please wait ${rate.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = siteVisitInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Invalid site visit details.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const dedupKey = `visit:${data.contact_number}:${data.preferred_date}:${data.property_id || "any"}`;
  if (isDuplicateSubmission(dedupKey, 5 * 60_000)) {
    return NextResponse.json(
      { error: "You have already requested a visit for this date. Our team will confirm shortly." },
      { status: 409 }
    );
  }

  const sessionUser = await getCurrentSessionUser();
  const { visit, lead } = await createSiteVisitRequest({
    property_id: data.property_id || null,
    property_code: data.property_code || null,
    property_title: data.property_title || null,
    customer_user_id: sessionUser?.id ?? null,
    customer_name: data.customer_name,
    contact_number: data.contact_number,
    preferred_date: data.preferred_date,
    preferred_time: data.preferred_time,
    visitors_count: data.visitors_count,
    additional_requirements: data.additional_requirements,
    utm_source: data.utm_source || null,
    utm_medium: data.utm_medium || null,
    utm_campaign: data.utm_campaign || null,
    landing_page: data.landing_page || null,
  });

  const runtime = getRuntimeModeInfo();
  return NextResponse.json(
    {
      success: true,
      visitId: visit.id,
      leadId: lead.id,
      status: visit.status, // Always "pending"
      mode: runtime.mode,
      isDemoMode: runtime.isDemoMode,
      message: runtime.isDemoMode
        ? "Site visit request saved locally in Demonstration Mode with status 'Pending' until confirmed by an advisor."
        : "Site visit request received. Your booking remains pending until confirmed by our team.",
    },
    { status: 201 }
  );
}
