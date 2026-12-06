"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CATEGORY_LABELS_TE } from "@/config/i18n";
import { usePlatform } from "@/components/providers/PlatformProvider";

const CATEGORY_TILES = [
  {
    category: "Apartments",
    image: "/images/apartment-exterior.webp",
    caption: "Contemporary 2 & 3 BHK residences",
  },
  {
    category: "Villas",
    image: "/images/independent-villa.webp",
    caption: "Spacious private architectural living",
  },
  {
    category: "Independent Houses",
    image: "/images/signature-villa-twilight.webp",
    caption: "Stand-alone family homes & duplexes",
  },
  {
    category: "Open Plots",
    image: "/images/open-plots-aerial.webp",
    caption: "Illustrative plotted layout concepts",
  },
  {
    category: "Commercial Properties",
    image: "/images/commercial-property.webp",
    caption: "Retail showrooms & office floors",
  },
  {
    category: "Residential Projects",
    image: "/images/hero-architecture.webp",
    caption: "New coastal & highway developments",
  },
] as const;

export function CategoryShowcase({
  countsByCategory,
}: {
  countsByCategory: Record<string, number>;
}) {
  const { lang, t } = usePlatform();

  return (
    <section className="category-showcase py-16 lg:py-24 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <p className="font-ui text-xs uppercase tracking-[0.2em] text-[#123C32] font-semibold">
            {t("categories_eyebrow")}
          </p>
          <h2 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#14251F] mt-2">
            {t("categories_heading")}
          </h2>
        </div>
        <Link
          href="/properties"
          className="inline-flex items-center gap-1.5 font-ui text-sm font-semibold text-[#123C32] hover:text-[#0B1512]"
        >
          <span>Browse Full Inventory</span>
          <ArrowUpRight className="w-4 h-4 text-[#D9F36B]" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {CATEGORY_TILES.map((tile) => {
          const count = countsByCategory[tile.category] ?? 0;
          const label =
            lang === "te" ? CATEGORY_LABELS_TE[tile.category] || tile.category : tile.category;
          return (
            <Link
              key={tile.category}
              href={`/properties?category=${encodeURIComponent(tile.category)}`}
              className="group relative aspect-[16/11] rounded-2xl overflow-hidden bg-[#0B1512] border border-[#123C32]/15 block"
            >
              <Image
                src={tile.image}
                alt={`${tile.category} — ${tile.caption}`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105 opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1512]/90 via-[#0B1512]/25 to-transparent" />

              <div className="absolute top-4 left-4">
                <span className="px-3 py-1 rounded-full bg-white/12 backdrop-blur-sm border border-white/20 text-white font-ui text-xs font-medium">
                  {count} {count === 1 ? "Listing" : "Listings"}
                </span>
              </div>

              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-3 text-white">
                <div>
                  <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-white">
                    {label}
                  </h3>
                  <p className="font-ui text-xs text-white/75 mt-0.5">{tile.caption}</p>
                </div>
                <span className="w-10 h-10 rounded-full bg-[#D9F36B] text-[#0B1512] flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="w-5 h-5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
