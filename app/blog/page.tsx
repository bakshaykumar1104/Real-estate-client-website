import React from "react";
import type { Metadata } from "next";
import { listPublishedBlogPosts } from "@/lib/db/repository";
import { BlogPreviewSection } from "@/components/home/BlogPreviewSection";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Real Estate Insights & Buyer Guides",
  description:
    "Practical guides on home buying, property documentation, home loan EMIs, and area terminology in Visakhapatnam.",
};

export default async function BlogIndexPage() {
  const posts = await listPublishedBlogPosts();
  return <BlogPreviewSection posts={posts} />;
}
