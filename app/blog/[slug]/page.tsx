import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, Clock } from "lucide-react";
import { getBlogPostBySlug, listPublishedBlogPosts } from "@/lib/db/repository";
import { EnquiryForm } from "@/components/forms/EnquiryForm";

export async function generateStaticParams() {
  const posts = await listPublishedBlogPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) {
    return {
      title: "Article Not Found",
      description: "The requested buyer guide could not be found.",
    };
  }
  return {
    title: post.seo_title || post.title_en,
    description: post.seo_description || post.excerpt_en,
  };
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) notFound();

  return (
    <article className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-16 space-y-8">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 font-ui text-xs font-semibold text-[#123C32] hover:underline"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to All Guides</span>
      </Link>

      <header className="space-y-4">
        <div className="flex items-center gap-4 text-xs font-ui text-[#68766F]">
          <span className="inline-flex items-center gap-1 text-[#123C32] font-semibold">
            <BookOpen className="w-3.5 h-3.5 text-[#D9F36B]" />
            {post.category}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {post.reading_time_minutes} min read
          </span>
        </div>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#14251F] leading-tight">
          {post.title_en}
        </h1>
        {post.title_te && (
          <p className="text-lg text-[#123C32] font-medium">{post.title_te}</p>
        )}
      </header>

      <div className="relative aspect-[16/9] rounded-2xl overflow-hidden border border-[#123C32]/15 bg-[#0B1512]">
        <Image
          src={post.cover_image}
          alt={post.title_en}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 960px"
          className="object-cover"
        />
      </div>

      <div className="bg-white border border-[#123C32]/12 rounded-2xl p-6 sm:p-10 space-y-6">
        <div className="prose prose-sm sm:prose-base max-w-none text-[#14251F] whitespace-pre-line leading-relaxed">
          {post.content_en}
        </div>
        {post.content_te && (
          <div className="pt-6 border-t border-[#123C32]/10 space-y-2">
            <p className="font-ui text-xs uppercase tracking-wider text-[#123C32] font-semibold">
              తెలుగు సారాంశం (Telugu Summary)
            </p>
            <div className="text-sm sm:text-base text-[#14251F]/90 whitespace-pre-line leading-relaxed">
              {post.content_te}
            </div>
          </div>
        )}
      </div>

      <div className="bg-white border border-[#123C32]/15 rounded-2xl p-6 sm:p-8">
        <EnquiryForm
          heading="Have Questions About Buying or Documentation?"
          subheading="Request a guidance call from our Visakhapatnam advisory desk."
          defaultMessage={`Question regarding guide: ${post.title_en}`}
        />
      </div>
    </article>
  );
}
