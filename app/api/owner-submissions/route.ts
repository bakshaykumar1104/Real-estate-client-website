import { NextRequest, NextResponse } from "next/server";
import { createOwnerSubmission, getRuntimeModeInfo } from "@/lib/db/repository";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { ownerSubmissionSchema } from "@/lib/validation/schemas";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rate = checkRateLimit(`owner-sub:${ip}`, 6, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Rate limit reached. Please retry after ${rate.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = ownerSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Please verify all required property submission fields.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const submission = await createOwnerSubmission({
    full_name: data.full_name,
    phone: data.phone,
    property_type: data.property_type,
    listing_intent: data.listing_intent,
    property_location: data.property_location,
    expected_price: data.expected_price,
    plot_area_sqyd: data.plot_area_sqyd ?? null,
    built_up_area_sqft: data.built_up_area_sqft ?? null,
    bedrooms: data.bedrooms ?? null,
    facing: data.facing ?? null,
    description: data.description,
    additional_info: data.additional_info || "",
    image_urls: data.image_urls,
  });

  const runtime = getRuntimeModeInfo();
  return NextResponse.json(
    {
      success: true,
      id: submission.id,
      status: submission.status, // pending_review — never auto-published
      mode: runtime.mode,
      isDemoMode: runtime.isDemoMode,
      message:
        "Submission queued for moderation review. Owner listings are reviewed by our team before publication.",
    },
    { status: 201 }
  );
}
