"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Building, GraduationCap, Hospital, Route } from "lucide-react";
import { usePlatform } from "@/components/providers/PlatformProvider";
import type { LocationProfile } from "@/types/domain";

export function LocationDiscovery({
  locations,
  countsByLocation,
}: {
  locations: LocationProfile[];
  countsByLocation: Record<string, number>;
}) {
  const { lang, t } = usePlatform();

  return (
    <section className="location-showcase py-16 lg:py-24 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <p className="font-ui text-xs uppercase tracking-[0.2em] text-[#123C32] font-semibold">
            {t("locations_eyebrow")}
          </p>
          <h2 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#14251F] mt-2">
            {t("locations_heading")}
          </h2>
        </div>
        <Link
          href="/locations"
          className="inline-flex items-center gap-1.5 font-ui text-sm font-semibold text-[#123C32] hover:text-[#0B1512]"
        >
          <span>Explore All Area Guides</span>
          <ArrowUpRight className="w-4 h-4 text-[#D9F36B]" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {locations.map((loc) => {
          const count = countsByLocation[loc.slug] ?? 0;
          const name = lang === "te" ? loc.name_te : loc.name_en;
          const tagline = lang === "te" ? loc.tagline_te : loc.tagline_en;
          return (
            <Link
              key={loc.id}
              href={`/properties/${loc.slug}`}
              className="group bg-white rounded-2xl border border-[#123C32]/12 overflow-hidden shadow-sm hover:shadow-lg transition-all flex flex-col"
            >
              <div className="relative aspect-[16/10] bg-[#0B1512] overflow-hidden">
                <Image
                  src={loc.image_url}
                  alt={`${loc.name_en}, Visakhapatnam`}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1512]/85 via-transparent to-transparent" />
                <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#0B1512]/80 text-[#D9F36B] font-ui text-xs font-semibold border border-white/15">
                  {count} {count === 1 ? "Property" : "Properties"}
                </div>
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <h3 className="font-editorial text-2xl font-semibold">{name}</h3>
                  <p className="font-ui text-xs text-white/80 mt-0.5">{tagline}</p>
                </div>
              </div>

              <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                <div className="grid grid-cols-2 gap-2.5 text-xs font-ui text-[#68766F]">
                  {loc.highlights.schools[0] && (
                    <div className="flex items-start gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-[#123C32] shrink-0 mt-0.5" />
                      <span className="line-clamp-1">{loc.highlights.schools[0]}</span>
                    </div>
                  )}
                  {loc.highlights.hospitals[0] && (
                    <div className="flex items-start gap-1.5">
                      <Hospital className="w-3.5 h-3.5 text-[#123C32] shrink-0 mt-0.5" />
                      <span className="line-clamp-1">{loc.highlights.hospitals[0]}</span>
                    </div>
                  )}
                  {loc.highlights.connectivity[0] && (
                    <div className="flex items-start gap-1.5">
                      <Route className="w-3.5 h-3.5 text-[#123C32] shrink-0 mt-0.5" />
                      <span className="line-clamp-1">{loc.highlights.connectivity[0]}</span>
                    </div>
                  )}
                  {loc.highlights.employment[0] && (
                    <div className="flex items-start gap-1.5">
                      <Building className="w-3.5 h-3.5 text-[#123C32] shrink-0 mt-0.5" />
                      <span className="line-clamp-1">{loc.highlights.employment[0]}</span>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-[#123C32]/10 flex items-center justify-between text-xs font-ui font-semibold text-[#123C32]">
                  <span>View {loc.name_en} Listings</span>
                  <ArrowUpRight className="w-4 h-4 text-[#D9F36B] transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
