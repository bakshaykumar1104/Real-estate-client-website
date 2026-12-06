"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Bath,
  BedDouble,
  Compass,
  GitCompareArrows,
  Heart,
  MapPin,
  Maximize2,
  ShieldCheck,
} from "lucide-react";
import { CATEGORY_LABELS_TE, FACING_LABELS_TE } from "@/config/i18n";
import { formatInrCompact } from "@/lib/finance/emi";
import { usePlatform } from "@/components/providers/PlatformProvider";
import type { PublicPropertyDTO } from "@/types/domain";

export function PropertyCard({
  property,
  layout = "grid",
}: {
  property: PublicPropertyDTO;
  layout?: "grid" | "list";
}) {
  const { lang, t, isFavorite, toggleFavorite, compareIds, toggleCompare } = usePlatform();
  const [compareFeedback, setCompareFeedback] = useState<string | null>(null);

  const fav = isFavorite(property.id);
  const compared = compareIds.includes(property.id);
  const heroImage =
    property.media.find((m) => m.type === "image")?.url || "/images/apartment-exterior.webp";

  const title = lang === "te" && property.title_te ? property.title_te : property.title_en;
  const categoryLabel =
    lang === "te" ? CATEGORY_LABELS_TE[property.category] || property.category : property.category;
  const availability =
    lang === "te" && property.availability_label_te
      ? property.availability_label_te
      : property.availability_label_en;
  const facingDisplay =
    property.facing && lang === "te"
      ? FACING_LABELS_TE[property.facing] || property.facing
      : property.facing;

  const formattedPrice = property.is_price_on_request
    ? t("price_on_request")
    : property.price_unit === "per_month" && property.price_inr
      ? `${formatInrCompact(property.price_inr)} / mo`
      : formatInrCompact(property.price_inr);

  function handleCompare() {
    const res = toggleCompare(property.id);
    if (res.limitReached) {
      setCompareFeedback("Max 4 properties in comparison");
      setTimeout(() => setCompareFeedback(null), 2600);
    }
  }

  return (
    <article
      data-testid={`property-card-${property.property_code}`}
      className={`property-card group bg-white border border-[#123C32]/12 rounded-2xl overflow-hidden shadow-[0_6px_24px_-12px_rgba(11,21,18,0.12)] hover:shadow-[0_14px_34px_-14px_rgba(11,21,18,0.2)] transition-all duration-300 flex ${
        layout === "list" ? "flex-col md:flex-row" : "flex-col"
      }`}
    >
      {/* Image Area */}
      <div
        className={`relative overflow-hidden bg-[#0B1512] ${
          layout === "list" ? "md:w-[360px] shrink-0 aspect-[16/10] md:aspect-auto" : "aspect-[16/10]"
        }`}
      >
        <Link href={`/property/${property.slug}`} className="relative block w-full h-full">
          <Image
            src={heroImage}
            alt={title}
            fill
            sizes={layout === "list" ? "(max-width: 768px) 100vw, 360px" : "(max-width: 768px) 100vw, 33vw"}
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1512]/70 via-transparent to-black/20" />
        </Link>

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-12 flex flex-wrap gap-1.5">
          <span className="px-2.5 py-1 rounded-md bg-[#0B1512]/80 backdrop-blur-sm text-white font-ui text-[11px] font-medium border border-white/15">
            {categoryLabel}
          </span>
          {property.is_verified_listing && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#123C32] text-[#D9F36B] font-ui text-[11px] font-medium">
              <ShieldCheck className="w-3 h-3" />
              Verified
            </span>
          )}
          {property.is_demo_sample && (
            <span className="px-2 py-1 rounded-md bg-[#D9F36B]/95 text-[#0B1512] font-ui text-[10px] font-semibold uppercase tracking-wide">
              {t("demo_sample_tag")}
            </span>
          )}
        </div>

        {/* Favorite Icon Button */}
        <button
          type="button"
          onClick={() => toggleFavorite(property.id)}
          aria-label={fav ? `Remove ${title} from saved` : `Save ${title}`}
          aria-pressed={fav}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center border transition-colors ${
            fav
              ? "bg-[#D9F36B] border-[#D9F36B] text-[#0B1512]"
              : "bg-[#0B1512]/65 border-white/25 text-white hover:bg-[#0B1512]"
          }`}
        >
          <Heart className={`w-4 h-4 ${fav ? "fill-current" : ""}`} />
        </button>

        {/* Bottom Overlay Price & Code */}
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-white">
          <div>
            <p className="font-ui text-lg font-semibold tracking-tight text-white">
              {formattedPrice}
            </p>
            {!property.is_price_on_request && property.price_per_sqft && (
              <p className="font-ui text-[11px] text-white/80">
                ₹{property.price_per_sqft.toLocaleString("en-IN")} / sq.ft
              </p>
            )}
          </div>
          <span className="px-2 py-0.5 rounded bg-black/55 border border-white/15 font-ui text-[11px] text-[#D9F36B]">
            {property.property_code}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs font-ui text-[#68766F]">
            <span className="inline-flex items-center gap-1 text-[#123C32] font-medium">
              <MapPin className="w-3.5 h-3.5 text-[#D9F36B]" />
              {property.locality}, {property.city}
            </span>
            <span className="text-[11px] px-2 py-0.5 rounded bg-[#F3F0E6] text-[#14251F] border border-[#123C32]/10">
              {availability}
            </span>
          </div>

          <Link href={`/property/${property.slug}`} className="block">
            <h3 className="font-editorial text-xl font-semibold text-[#14251F] leading-snug group-hover:text-[#123C32] transition-colors line-clamp-2">
              {title}
            </h3>
          </Link>

          {/* Architectural Specs Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[#123C32]/10 text-xs font-ui">
            {property.bedrooms !== null && (
              <div className="flex items-center gap-1.5 text-[#14251F]">
                <BedDouble className="w-3.5 h-3.5 text-[#68766F]" />
                <span>
                  {property.bedrooms} {t("bedrooms_short")}
                </span>
              </div>
            )}
            {property.bathrooms !== null && (
              <div className="flex items-center gap-1.5 text-[#14251F]">
                <Bath className="w-3.5 h-3.5 text-[#68766F]" />
                <span>
                  {property.bathrooms} {t("bathrooms_short")}
                </span>
              </div>
            )}
            {property.built_up_area_sqft !== null && (
              <div className="flex items-center gap-1.5 text-[#14251F]">
                <Maximize2 className="w-3.5 h-3.5 text-[#68766F]" />
                <span>{property.built_up_area_sqft.toLocaleString("en-IN")} sq.ft</span>
              </div>
            )}
            {property.plot_area_sqyd !== null && (
              <div className="flex items-center gap-1.5 text-[#14251F]">
                <Maximize2 className="w-3.5 h-3.5 text-[#68766F]" />
                <span>{property.plot_area_sqyd} sq.yd</span>
              </div>
            )}
            {facingDisplay && (
              <div className="flex items-center gap-1.5 text-[#14251F]">
                <Compass className="w-3.5 h-3.5 text-[#68766F]" />
                <span>{facingDisplay}</span>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-3 border-t border-[#123C32]/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCompare}
              aria-pressed={compared}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg font-ui text-xs font-medium border transition-colors min-h-[38px] ${
                compared
                  ? "bg-[#123C32] text-white border-[#123C32]"
                  : "bg-[#F3F0E6] text-[#14251F] border-[#123C32]/15 hover:border-[#123C32]/40"
              }`}
            >
              <GitCompareArrows className="w-3.5 h-3.5" />
              <span>{compared ? t("compared_property") : t("compare_property")}</span>
            </button>
            {compareFeedback && (
              <span className="text-[11px] font-ui text-amber-800">{compareFeedback}</span>
            )}
          </div>

          <Link
            href={`/property/${property.slug}`}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-[#123C32] text-white hover:bg-[#0B1512] font-ui text-xs font-semibold transition-colors min-h-[38px]"
          >
            <span>{t("view_details")}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#D9F36B]" />
          </Link>
        </div>
      </div>
    </article>
  );
}
