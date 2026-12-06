import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffSession } from "@/lib/auth/session";
import { listAllBlogPostsAdmin, upsertBlogPost } from "@/lib/db/repository";

export async function GET() {
  const auth = await requireStaffSession("blog:manage");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const posts = await listAllBlogPostsAdmin();
  return NextResponse.json({ posts });
}

const blogSchema = z.object({
  id: z.string().optional(),
  slug: z.string().trim().min(3).max(160),
  title_en: z.string().trim().min(4).max(180),
  title_te: z.string().trim().max(220).default(""),
  category: z.enum([
    "Buying Guide",
    "Documentation",
    "Home Loans",
    "Location Guide",
    "Maintenance",
    "Terminology",
  ]),
  excerpt_en: z.string().trim().min(10).max(400),
  excerpt_te: z.string().trim().max(500).default(""),
  content_en: z.string().trim().min(20).max(10000),
  content_te: z.string().trim().max(10000).default(""),
  cover_image: z.string().trim().default("/images/living-room.webp"),
  published: z.boolean().default(false),
  reading_time_minutes: z.coerce.number().int().min(1).max(30).default(4),
  seo_title: z.string().trim().max(160).default(""),
  seo_description: z.string().trim().max(240).default(""),
});

export async function POST(request: NextRequest) {
  const auth = await requireStaffSession("blog:manage");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
  const parsed = blogSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid blog fields." }, { status: 400 });
  }
  const data = parsed.data;
  const saved = await upsertBlogPost(
    {
      ...data,
      seo_title: data.seo_title || data.title_en,
      seo_description: data.seo_description || data.excerpt_en,
    },
    auth.user
  );
  return NextResponse.json({ post: saved }, { status: 201 });
}
