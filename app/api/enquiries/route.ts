import { NextRequest, NextResponse } from "next/server";
import { getCurrentSessionUser } from "@/lib/auth/session";
import { createLead, getRuntimeModeInfo } from "@/lib/db/repository";
import { checkRateLimit, getClientIp, isDuplicateSubmission } from "@/lib/security/rate-limit";
import { enquiryInputSchema } from "@/lib/validation/schemas";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rate = checkRateLimit(`enquiry:${ip}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Please wait ${rate.retryAfterSeconds}s and try again.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = enquiryInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Please verify the highlighted form fields.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const dedupKey = `lead:${data.phone}:${data.form_type}:${data.property_id || "general"}`;
  if (isDuplicateSubmission(dedupKey, 5 * 60_000)) {
    return NextResponse.json(
      {
        error:
          "An identical enquiry from this number was just received. Our team will follow up shortly.",
      },
      { status: 409 }
    );
  }

  const sessionUser = await getCurrentSessionUser();
  const lead = await createLead({
    full_name: data.full_name,
    phone: data.phone,
    email: data.email || null,
    preferred_contact_method: data.preferred_contact_method,
    preferred_language: data.preferred_language,
    property_id: data.property_id || null,
    property_code: data.property_code || null,
    property_title: data.property_title || null,
    budget_range: data.budget_range || null,
    preferred_location: data.preferred_location || null,
    message: data.message,
    form_type: data.form_type,
    consent_accepted: data.consent_accepted,
    utm_source: data.utm_source || null,
    utm_medium: data.utm_medium || null,
    utm_campaign: data.utm_campaign || null,
    landing_page: data.landing_page || null,
    referral_source: data.referral_source || null,
    customer_user_id: sessionUser?.id ?? null,
  });

  const runtime = getRuntimeModeInfo();
  return NextResponse.json(
    {
      success: true,
      id: lead.id,
      mode: runtime.mode,
      isDemoMode: runtime.isDemoMode,
      externalDelivery: !runtime.isDemoMode,
      message: runtime.isDemoMode
        ? "Enquiry recorded in the local Demonstration Database. In demo mode, no external SMS/email/WhatsApp message is sent automatically."
        : "Your enquiry has been recorded. Our advisory team will contact you shortly.",
    },
    { status: 201 }
  );
}
