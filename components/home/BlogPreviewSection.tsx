"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Clock } from "lucide-react";
import { usePlatform } from "@/components/providers/PlatformProvider";
import type { BlogPostRecord } from "@/types/domain";

export function BlogPreviewSection({ posts }: { posts: BlogPostRecord[] }) {
  const { lang, t } = usePlatform();

  return (
    <section className="py-16 lg:py-24 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <p className="font-ui text-xs uppercase tracking-[0.2em] text-[#123C32] font-semibold">
            {t("blog_eyebrow")}
          </p>
          <h2 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#14251F] mt-2">
            {t("blog_heading")}
          </h2>
        </div>
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 font-ui text-sm font-semibold text-[#123C32] hover:text-[#0B1512]"
        >
          <span>All Buyer &amp; Owner Guides</span>
          <ArrowUpRight className="w-4 h-4 text-[#D9F36B]" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {posts.slice(0, 4).map((post) => {
          const title = lang === "te" && post.title_te ? post.title_te : post.title_en;
          const excerpt = lang === "te" && post.excerpt_te ? post.excerpt_te : post.excerpt_en;
          return (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group bg-white rounded-2xl border border-[#123C32]/12 overflow-hidden flex flex-col hover:shadow-md transition-shadow"
            >
              <div className="relative aspect-[16/10] bg-[#0B1512] overflow-hidden">
                <Image
                  src={post.cover_image}
                  alt={title}
                  fill
                  sizes="(max-width: 768px) 100vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-ui text-[#68766F]">
                    <span className="inline-flex items-center gap-1 text-[#123C32] font-semibold">
                      <BookOpen className="w-3.5 h-3.5 text-[#D9F36B]" />
                      {post.category}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {post.reading_time_minutes} min
                    </span>
                  </div>
                  <h3 className="font-editorial text-xl font-semibold text-[#14251F] group-hover:text-[#123C32] leading-snug line-clamp-2">
                    {title}
                  </h3>
                  <p className="text-xs text-[#68766F] leading-relaxed line-clamp-3">{excerpt}</p>
                </div>

                <span className="font-ui text-xs font-semibold text-[#123C32] inline-flex items-center gap-1">
                  Read Guide <ArrowUpRight className="w-3.5 h-3.5 text-[#D9F36B]" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
