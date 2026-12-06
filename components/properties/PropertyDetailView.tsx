"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Bath,
  BedDouble,
  Building2,
  Calendar,
  Car,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  Expand,
  GitCompareArrows,
  Heart,
  Layers,
  MapPin,
  Maximize2,
  MessageCircle,
  Phone,
  Share2,
  ShieldCheck,
  X,
} from "lucide-react";
import { buildWhatsAppUrl, formatPhoneHref } from "@/config/brand";
import { CATEGORY_LABELS_TE } from "@/config/i18n";
import { formatInrCompact, formatInrFull } from "@/lib/finance/emi";
import { EmiCalculator } from "@/components/calculators/EmiCalculator";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { SiteVisitForm } from "@/components/forms/SiteVisitForm";
import { PropertyMap } from "@/components/maps/PropertyMap";
import { PropertyCard } from "@/components/properties/PropertyCard";
import { usePlatform } from "@/components/providers/PlatformProvider";
import type { PublicPropertyDTO } from "@/types/domain";

export function PropertyDetailView({
  property,
  similarProperties,
}: {
  property: PublicPropertyDTO;
  similarProperties: PublicPropertyDTO[];
}) {
  const {
    lang,
    t,
    settings,
    isFavorite,
    toggleFavorite,
    compareIds,
    toggleCompare,
    markPropertyViewed,
  } = usePlatform();

  const [activeMediaIdx, setActiveMediaIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [panelTab, setPanelTab] = useState<"enquiry" | "visit">("enquiry");
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  useEffect(() => {
    markPropertyViewed(property.id);
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event_name: "property_view",
        property_id: property.id,
        path: `/property/${property.slug}`,
      }),
    }).catch(() => {});
  }, [property.id, property.slug, markPropertyViewed]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") setActiveMediaIdx((i) => (i + 1) % mediaList.length);
      if (e.key === "ArrowLeft") setActiveMediaIdx((i) => (i - 1 + mediaList.length) % mediaList.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const mediaList = property.media.length
    ? property.media
    : [
        {
          id: "fallback",
          property_id: property.id,
          url: "/images/apartment-exterior.webp",
          type: "image" as const,
          caption: property.title_en,
          is_illustrative: true,
          sort_order: 1,
          created_at: property.created_at,
        },
      ];

  const activeMedia = mediaList[activeMediaIdx] || mediaList[0];
  const fav = isFavorite(property.id);
  const compared = compareIds.includes(property.id);

  const title = lang === "te" && property.title_te ? property.title_te : property.title_en;
  const description =
    lang === "te" && property.description_te ? property.description_te : property.description_en;
  const categoryLabel =
    lang === "te" ? CATEGORY_LABELS_TE[property.category] || property.category : property.category;

  const displayPrice = property.is_price_on_request
    ? t("price_on_request")
    : property.price_unit === "per_month" && property.price_inr
      ? `${formatInrFull(property.price_inr)} / month`
      : formatInrFull(property.price_inr);

  const whatsappHref = buildWhatsAppUrl({
    phone: settings.whatsapp_number,
    brandName: settings.brand_name,
    propertyCode: property.property_code,
    propertyTitle: property.title_en,
    listingUrl:
      typeof window !== "undefined"
        ? window.location.href
        : `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/property/${property.slug}`,
  });

  async function handleShare() {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url: shareUrl });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareFeedback("Listing link copied!");
      setTimeout(() => setShareFeedback(null), 2500);
    } catch {
      setShareFeedback("Copy URL from browser bar");
      setTimeout(() => setShareFeedback(null), 2500);
    }
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 lg:py-12 pb-24 lg:pb-16 space-y-10">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="font-ui text-xs text-[#68766F] flex flex-wrap items-center gap-2">
        <Link href="/" className="hover:text-[#123C32]">Home</Link>
        <span>/</span>
        <Link href="/properties" className="hover:text-[#123C32]">Properties</Link>
        <span>/</span>
        <Link href={`/properties/${property.locality_slug}`} className="hover:text-[#123C32]">
          {property.locality}
        </Link>
        <span>/</span>
        <span className="text-[#123C32] font-semibold">{property.property_code}</span>
      </nav>

      {/* Editorial Bento Media Gallery (inspired by Habitect layout) */}
      <section aria-label="Property gallery" className="space-y-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#0B1512] border border-[#123C32]/15">
            {activeMedia.type === "video" ? (
              <video src={activeMedia.url} controls className="w-full h-full object-cover" />
            ) : (
              <Image
                src={activeMedia.url}
                alt={activeMedia.caption || title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 66vw"
                className={activeMedia.type === "floor_plan" ? "object-contain bg-white p-4" : "object-cover"}
              />
            )}

            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Open full-screen gallery"
              className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/90 text-[#14251F] font-ui text-xs font-semibold shadow hover:bg-white"
            >
              <Expand className="w-3.5 h-3.5" />
              <span>Expand ({activeMediaIdx + 1}/{mediaList.length})</span>
            </button>

            {activeMedia.is_illustrative && (
              <span className="absolute bottom-4 left-4 px-3 py-1 rounded-lg bg-[#0B1512]/80 text-[#D9F36B] font-ui text-[11px] font-medium border border-white/15">
                Illustrative Architectural Visual
              </span>
            )}
          </div>

          <div className="lg:col-span-4 grid grid-cols-3 lg:grid-cols-2 gap-3 content-start">
            {mediaList.slice(0, 6).map((m, idx) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveMediaIdx(idx)}
                className={`relative aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all bg-white ${
                  idx === activeMediaIdx
                    ? "border-[#123C32] ring-2 ring-[#D9F36B]"
                    : "border-transparent opacity-80 hover:opacity-100"
                }`}
              >
                <Image
                  src={m.url}
                  alt={m.caption || `View ${idx + 1}`}
                  fill
                  sizes="(max-width: 1024px) 33vw, 200px"
                  className={m.type === "floor_plan" ? "object-contain p-1" : "object-cover"}
                />
                {m.type === "floor_plan" && (
                  <span className="absolute bottom-1 left-1 right-1 text-center bg-[#123C32]/90 text-white font-ui text-[10px] py-0.5 rounded">
                    Floor Plan
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content + Sticky Conversion Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Details Column */}
        <div className="lg:col-span-8 space-y-10">
          {/* Summary Header */}
          <div className="bg-white border border-[#123C32]/12 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-lg bg-[#123C32] text-white font-ui text-xs font-semibold">
                  {property.property_code}
                </span>
                <span className="px-3 py-1 rounded-lg bg-[#F3F0E6] border border-[#123C32]/15 text-[#14251F] font-ui text-xs font-medium">
                  {categoryLabel}
                </span>
                {property.is_demo_sample && (
                  <span className="px-3 py-1 rounded-lg bg-[#D9F36B]/25 text-[#14251F] font-ui text-xs font-semibold">
                    Illustrative Sample Listing
                  </span>
                )}
                {property.is_verified_listing && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-50 text-emerald-900 font-ui text-xs font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleFavorite(property.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border font-ui text-xs font-medium ${
                    fav
                      ? "bg-[#D9F36B] border-[#D9F36B] text-[#0B1512]"
                      : "bg-white border-[#123C32]/20 text-[#14251F]"
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${fav ? "fill-current" : ""}`} />
                  <span>{fav ? t("saved_property") : t("save_property")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleCompare(property.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border font-ui text-xs font-medium ${
                    compared
                      ? "bg-[#123C32] border-[#123C32] text-white"
                      : "bg-white border-[#123C32]/20 text-[#14251F]"
                  }`}
                >
                  <GitCompareArrows className="w-3.5 h-3.5" />
                  <span>{compared ? t("compared_property") : t("compare_property")}</span>
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#123C32]/20 text-[#14251F] font-ui text-xs font-medium"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{t("share_property")}</span>
                </button>
              </div>
            </div>

            {shareFeedback && (
              <p className="font-ui text-xs text-[#123C32] font-semibold">{shareFeedback}</p>
            )}

            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-[#123C32]/10 pb-6">
              <div className="space-y-2">
                <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#14251F]">
                  {title}
                </h1>
                <p className="inline-flex items-center gap-1.5 font-ui text-sm text-[#68766F]">
                  <MapPin className="w-4 h-4 text-[#D9F36B]" />
                  <span>{property.address_summary}</span>
                </p>
              </div>

              <div className="md:text-right shrink-0">
                <p
                  data-testid="property-price-display"
                  className="font-ui text-2xl sm:text-3xl font-bold text-[#123C32]"
                >
                  {displayPrice}
                </p>
                {!property.is_price_on_request && property.price_per_sqft && (
                  <p className="font-ui text-xs text-[#68766F] mt-0.5">
                    Approx. ₹{property.price_per_sqft.toLocaleString("en-IN")} / sq.ft
                  </p>
                )}
                {property.price_negotiable !== null && (
                  <p className="font-ui text-xs text-[#123C32] mt-1 font-medium">
                    {property.price_negotiable ? "Price Negotiable" : "Fixed Price"}
                  </p>
                )}
                <p className="font-ui text-xs text-[#68766F] mt-1">
                  Status: <strong className="text-[#14251F]">{property.availability_label_en}</strong>
                </p>
              </div>
            </div>

            {/* Key Architectural Specs Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-ui text-xs">
              {property.bedrooms !== null && (
                <div className="p-3 rounded-xl bg-[#F3F0E6]">
                  <span className="text-[#68766F] flex items-center gap-1"><BedDouble className="w-3.5 h-3.5" /> Bedrooms</span>
                  <p className="font-semibold text-sm text-[#14251F] mt-1">{property.bedrooms} BHK</p>
                </div>
              )}
              {property.bathrooms !== null && (
                <div className="p-3 rounded-xl bg-[#F3F0E6]">
                  <span className="text-[#68766F] flex items-center gap-1"><Bath className="w-3.5 h-3.5" /> Bathrooms</span>
                  <p className="font-semibold text-sm text-[#14251F] mt-1">{property.bathrooms}</p>
                </div>
              )}
              {property.built_up_area_sqft !== null && (
                <div className="p-3 rounded-xl bg-[#F3F0E6]">
                  <span className="text-[#68766F] flex items-center gap-1"><Maximize2 className="w-3.5 h-3.5" /> Built-up Area</span>
                  <p className="font-semibold text-sm text-[#14251F] mt-1">
                    {property.built_up_area_sqft.toLocaleString("en-IN")} sq.ft
                  </p>
                </div>
              )}
              {property.carpet_area_sqft !== null && (
                <div className="p-3 rounded-xl bg-[#F3F0E6]">
                  <span className="text-[#68766F]">Carpet Area</span>
                  <p className="font-semibold text-sm text-[#14251F] mt-1">
                    {property.carpet_area_sqft.toLocaleString("en-IN")} sq.ft
                  </p>
                </div>
              )}
              {property.plot_area_sqyd !== null && (
                <div className="p-3 rounded-xl bg-[#F3F0E6]">
                  <span className="text-[#68766F]">Plot Area</span>
                  <p className="font-semibold text-sm text-[#14251F] mt-1">{property.plot_area_sqyd} sq.yd</p>
                </div>
              )}
              {property.facing && (
                <div className="p-3 rounded-xl bg-[#F3F0E6]">
                  <span className="text-[#68766F] flex items-center gap-1"><Compass className="w-3.5 h-3.5" /> Facing</span>
                  <p className="font-semibold text-sm text-[#14251F] mt-1">{property.facing}</p>
                </div>
              )}
              {property.floor_number !== null && (
                <div className="p-3 rounded-xl bg-[#F3F0E6]">
                  <span className="text-[#68766F] flex items-center gap-1"><Layers className="w-3.5 h-3.5" /> Floor</span>
                  <p className="font-semibold text-sm text-[#14251F] mt-1">
                    {property.floor_number} of {property.total_floors ?? "-"}
                  </p>
                </div>
              )}
              <div className="p-3 rounded-xl bg-[#F3F0E6]">
                <span className="text-[#68766F] flex items-center gap-1"><Car className="w-3.5 h-3.5" /> Parking</span>
                <p className="font-semibold text-sm text-[#14251F] mt-1">
                  {property.parking_spaces > 0 ? `${property.parking_spaces} Slot(s)` : "Street / Open"}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#F3F0E6]">
                <span className="text-[#68766F] flex items-center gap-1"><Building2 className="w-3.5 h-3.5" /> Furnishing</span>
                <p className="font-semibold text-sm text-[#14251F] mt-1 capitalize">
                  {property.furnishing.replace("_", " ")}
                </p>
              </div>
              {property.construction_year && (
                <div className="p-3 rounded-xl bg-[#F3F0E6]">
                  <span className="text-[#68766F]">Year Built / Est.</span>
                  <p className="font-semibold text-sm text-[#14251F] mt-1">{property.construction_year}</p>
                </div>
              )}
            </div>
          </div>

          {/* Description & Specifications */}
          <div className="bg-white border border-[#123C32]/12 rounded-2xl p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#14251F] mb-3">
                About This Property
              </h2>
              <p className="text-sm sm:text-base text-[#14251F]/85 leading-relaxed whitespace-pre-line">
                {description}
              </p>
            </div>

            {property.amenities.length > 0 && (
              <div className="pt-4 border-t border-[#123C32]/10">
                <h3 className="font-ui text-sm font-semibold text-[#14251F] mb-3">
                  Amenities &amp; Features
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                  {property.amenities.map((am) => (
                    <div key={am} className="flex items-center gap-2 text-xs font-ui text-[#14251F]">
                      <CheckCircle2 className="w-4 h-4 text-[#123C32] shrink-0" />
                      <span>{am}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {Object.keys(property.specifications).length > 0 && (
              <div className="pt-4 border-t border-[#123C32]/10">
                <h3 className="font-ui text-sm font-semibold text-[#14251F] mb-3">
                  Specifications
                </h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-ui">
                  {Object.entries(property.specifications).map(([key, val]) => (
                    <div key={key} className="p-3 rounded-xl bg-[#F3F0E6] flex justify-between gap-3">
                      <dt className="text-[#68766F] font-medium">{key}</dt>
                      <dd className="text-[#14251F] font-semibold text-right">{val}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {property.approval_info && (
              <div className="pt-4 border-t border-[#123C32]/10">
                <h3 className="font-ui text-sm font-semibold text-[#14251F] mb-1">
                  Approval &amp; Registration Notes
                </h3>
                <p className="text-xs font-ui text-[#68766F]">{property.approval_info}</p>
              </div>
            )}

            {property.documents.length > 0 && (
              <div className="pt-4 border-t border-[#123C32]/10 space-y-2">
                <h3 className="font-ui text-sm font-semibold text-[#14251F]">
                  Public Fact Sheets &amp; Brochures
                </h3>
                <div className="flex flex-wrap gap-3">
                  {property.documents.map((doc) => (
                    <a
                      key={doc.id}
                      href={doc.url}
                      download
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F3F0E6] border border-[#123C32]/20 text-xs font-ui font-semibold text-[#123C32] hover:bg-[#123C32]/5"
                    >
                      <Download className="w-4 h-4 text-[#D9F36B]" />
                      <span>{doc.title}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Floor Plan Section (if present) */}
          {mediaList.some((m) => m.type === "floor_plan") && (
            <div className="bg-white border border-[#123C32]/12 rounded-2xl p-6 sm:p-8 space-y-4">
              <h2 className="font-editorial text-2xl font-semibold text-[#14251F]">
                Illustrative Floor Plan
              </h2>
              {mediaList
                .filter((m) => m.type === "floor_plan")
                .map((fp) => (
                  <div key={fp.id} className="space-y-2">
                    <div className="relative aspect-[16/10] rounded-xl overflow-hidden border border-[#123C32]/15 bg-[#F3F0E6]">
                      <Image
                        src={fp.url}
                        alt={fp.caption || "Property floor plan"}
                        fill
                        sizes="(max-width: 1024px) 100vw, 800px"
                        className="object-contain p-3"
                      />
                    </div>
                    <p className="text-xs font-ui text-[#68766F]">{fp.caption}</p>
                  </div>
                ))}
            </div>
          )}

          {/* Map & Nearby Highlights */}
          <div className="bg-white border border-[#123C32]/12 rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-editorial text-2xl font-semibold text-[#14251F]">
                Location &amp; Neighborhood Context
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                {property.coordinates_approximate && (
                  <span className="px-2.5 py-1 rounded-lg bg-[#F3F0E6] font-ui text-[11px] text-[#68766F]">
                    Approximate Locality Zone (Privacy Protected)
                  </span>
                )}
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${property.latitude},${property.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-[#123C32] text-white font-ui text-[11px] font-semibold hover:bg-[#0B1512]"
                >
                  Open in Google Maps
                </a>
              </div>
            </div>

            {property.nearby_highlights.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {property.nearby_highlights.map((h) => (
                  <span
                    key={h}
                    className="px-3 py-1.5 rounded-lg bg-[#F3F0E6] border border-[#123C32]/10 font-ui text-xs text-[#14251F]"
                  >
                    {h}
                  </span>
                ))}
              </div>
            )}

            <PropertyMap
              properties={[property]}
              centerLat={property.latitude}
              centerLng={property.longitude}
              zoom={13}
              heightClass="h-[340px]"
            />
          </div>

          {/* Home Loan Calculator (never uses hidden private asking price!) */}
          {property.loan_assistance_available && (
            <EmiCalculator
              initialPriceInr={
                !property.is_price_on_request && property.price_inr && property.price_unit === "total"
                  ? property.price_inr
                  : 6000000
              }
              propertyCode={property.property_code}
              propertyTitle={property.is_price_on_request ? `${property.property_code} (Illustrative Preset)` : title}
            />
          )}
        </div>

        {/* Sticky Right Enquiry & Conversion Panel */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
          <div className="bg-white border border-[#123C32]/15 rounded-2xl p-6 shadow-[0_12px_36px_-14px_rgba(11,21,18,0.16)] space-y-5">
            <div className="flex items-center justify-between border-b border-[#123C32]/10 pb-3">
              <div>
                <p className="font-ui text-xs uppercase tracking-wider text-[#68766F]">
                  Property Reference: {property.property_code}
                </p>
                <p className="font-ui text-xl font-bold text-[#123C32]">
                  {property.is_price_on_request ? t("price_on_request") : formatInrCompact(property.price_inr)}
                </p>
              </div>
            </div>

            {/* Direct Call & WhatsApp Buttons */}
            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={formatPhoneHref(settings.contact_phone)}
                className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#F3F0E6] border border-[#123C32]/20 text-[#123C32] hover:bg-[#123C32]/5 font-ui text-xs font-semibold min-h-[42px]"
              >
                <Phone className="w-4 h-4" />
                <span>{t("call_us")}</span>
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  fetch("/api/analytics", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      event_name: "whatsapp_click",
                      property_id: property.id,
                      path: `/property/${property.slug}`,
                    }),
                  }).catch(() => {});
                }}
                className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#123C32] text-[#D9F36B] hover:bg-[#0B1512] font-ui text-xs font-semibold min-h-[42px]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t("whatsapp_us")}</span>
              </a>
            </div>

            {/* Form Switcher: Request Details vs Schedule Site Visit */}
            <div className="grid grid-cols-2 bg-[#F3F0E6] p-1 rounded-xl font-ui text-xs font-semibold">
              <button
                type="button"
                onClick={() => setPanelTab("enquiry")}
                className={`py-2 rounded-lg transition-colors ${
                  panelTab === "enquiry" ? "bg-white text-[#123C32] shadow-sm" : "text-[#68766F]"
                }`}
              >
                {t("request_details")}
              </button>
              <button
                type="button"
                onClick={() => setPanelTab("visit")}
                className={`py-2 rounded-lg transition-colors inline-flex items-center justify-center gap-1 ${
                  panelTab === "visit" ? "bg-white text-[#123C32] shadow-sm" : "text-[#68766F]"
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>{t("schedule_visit")}</span>
              </button>
            </div>

            {panelTab === "enquiry" ? (
              <EnquiryForm
                formType="property_enquiry"
                propertyId={property.id}
                propertyCode={property.property_code}
                propertyTitle={property.title_en}
                defaultLocation={property.locality}
                compact
              />
            ) : (
              <SiteVisitForm
                propertyId={property.id}
                propertyCode={property.property_code}
                propertyTitle={property.title_en}
              />
            )}
          </div>
        </aside>
      </div>

      {/* Similar Properties */}
      {similarProperties.length > 0 && (
        <section className="pt-8 border-t border-[#123C32]/12 space-y-6">
          <h2 className="font-editorial text-3xl font-semibold text-[#14251F]">
            Similar Properties Nearby
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {similarProperties.map((sim) => (
              <PropertyCard key={sim.id} property={sim} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Non-Obstructive Sticky Bottom Action Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0B1512]/95 backdrop-blur-md border-t border-white/15 px-3 py-2.5 flex items-center justify-between gap-2">
        <a
          href={formatPhoneHref(settings.contact_phone)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-white/10 text-white font-ui text-xs font-semibold min-h-[42px]"
        >
          <Phone className="w-3.5 h-3.5 text-[#D9F36B]" />
          <span>Call</span>
        </a>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#123C32] text-[#D9F36B] font-ui text-xs font-semibold min-h-[42px]"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>WhatsApp</span>
        </a>
        <button
          type="button"
          onClick={() => {
            setPanelTab("visit");
            document.querySelector("aside form")?.scrollIntoView({ behavior: "smooth" });
          }}
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#D9F36B] text-[#0B1512] font-ui text-xs font-semibold min-h-[42px]"
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Book Visit</span>
        </button>
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full-screen property gallery"
          className="fixed inset-0 z-50 bg-black/92 text-white flex flex-col justify-between p-4 sm:p-6"
        >
          <div className="flex items-center justify-between">
            <span className="font-ui text-xs text-white/75">
              {activeMedia.caption || title} ({activeMediaIdx + 1}/{mediaList.length})
            </span>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close gallery"
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="relative flex-1 my-4">
            <Image
              src={activeMedia.url}
              alt={activeMedia.caption || title}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setActiveMediaIdx((i) => (i - 1 + mediaList.length) % mediaList.length)}
              aria-label="Previous image"
              className="p-3 rounded-full bg-white/10 hover:bg-white/20"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveMediaIdx((i) => (i + 1) % mediaList.length)}
              aria-label="Next image"
              className="p-3 rounded-full bg-white/10 hover:bg-white/20"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
