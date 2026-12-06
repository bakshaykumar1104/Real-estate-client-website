"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PropertyCard } from "@/components/properties/PropertyCard";
import { usePlatform } from "@/components/providers/PlatformProvider";
import type { PublicPropertyDTO } from "@/types/domain";

export function FeaturedShowcase({ properties }: { properties: PublicPropertyDTO[] }) {
  const { t } = usePlatform();
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = ["All", "Apartments", "Villas", "Independent Houses", "Open Plots", "Residential Projects"];

  const filtered =
    selectedCategory === "All"
      ? properties
      : properties.filter((p) => p.category === selectedCategory);

  return (
    <section className="featured-section py-16 lg:py-24 border-y border-[#123C32]/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="featured-section__eyebrow font-ui text-xs uppercase tracking-[0.2em] text-[#123C32] font-semibold">
              {t("featured_eyebrow")}
            </p>
            <h2 className="featured-section__title font-editorial text-3xl sm:text-5xl font-semibold text-[#14251F] mt-2">
              {t("featured_heading")}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-lg font-ui text-xs font-medium transition-colors min-h-[38px] ${
                  selectedCategory === cat
                    ? "bg-[#123C32] text-white"
                    : "bg-[#F3F0E6] text-[#14251F] hover:bg-[#123C32]/10"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.slice(0, 6).map((prop) => (
            <PropertyCard key={prop.id} property={prop} />
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <Link
            href="/properties"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#123C32] text-white hover:bg-[#0B1512] font-ui text-sm font-semibold transition-colors min-h-[48px]"
          >
            <span>{t("featured_view_all")}</span>
            <ArrowRight className="w-4 h-4 text-[#D9F36B]" />
          </Link>
        </div>
      </div>
    </section>
  );
}
