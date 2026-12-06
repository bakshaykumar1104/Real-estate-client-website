import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentSessionUser } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { createSupabaseServiceClient, isSupabaseConfigured } from "@/lib/db/supabase-client";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { ALLOWED_IMAGE_MIME_TYPES, MAX_IMAGE_UPLOAD_BYTES } from "@/lib/validation/schemas";

function matchesMagicBytes(buf: Buffer, mime: string): boolean {
  if (buf.length < 12) return false;
  if (mime === "image/jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mime === "image/png") {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    );
  }
  if (mime === "image/webp") {
    return (
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rate = checkRateLimit(`upload:${ip}`, 15, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ error: "Too many uploads. Please wait." }, { status: 429 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart form-data." }, { status: 400 });
  }

  const scope = String(formData.get("scope") || "owner_submission");
  if (scope === "admin_media") {
    const user = await getCurrentSessionUser();
    if (!user || !hasPermission(user.role, "media:upload")) {
      return NextResponse.json({ error: "Admin upload permission required." }, { status: 403 });
    }
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No image file supplied." }, { status: 400 });
  }

  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Only JPEG, PNG, and WebP images are permitted." },
      { status: 400 }
    );
  }

  if (file.size <= 0 || file.size > MAX_IMAGE_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: `Image must be smaller than ${Math.round(MAX_IMAGE_UPLOAD_BYTES / (1024 * 1024))} MB.` },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!matchesMagicBytes(buffer, file.type)) {
    return NextResponse.json(
      { error: "File contents do not match the declared image format." },
      { status: 400 }
    );
  }

  const ext = MIME_TO_EXT[file.type] || "jpg";
  const safeName = `${scope}/${crypto.randomUUID()}.${ext}`;

  if (isSupabaseConfigured()) {
    const service = createSupabaseServiceClient();
    if (service) {
      const { error: uploadError } = await service.storage
        .from("property-media")
        .upload(safeName, buffer, { contentType: file.type, upsert: false });

      if (uploadError) {
        return NextResponse.json(
          { error: `Storage upload failed: ${uploadError.message}` },
          { status: 500 }
        );
      }

      const { data: publicUrlData } = service.storage
        .from("property-media")
        .getPublicUrl(safeName);

      return NextResponse.json(
        {
          success: true,
          url: publicUrlData.publicUrl,
          size: file.size,
          mime: file.type,
        },
        { status: 201 }
      );
    }
  }

  const localName = `upload-${crypto.randomUUID()}.${ext}`;
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  fs.mkdirSync(uploadDir, { recursive: true });
  fs.writeFileSync(path.join(uploadDir, localName), buffer);

  return NextResponse.json(
    {
      success: true,
      url: `/uploads/${localName}`,
      size: file.size,
      mime: file.type,
    },
    { status: 201 }
  );
}
