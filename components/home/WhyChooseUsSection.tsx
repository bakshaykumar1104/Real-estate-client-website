"use client";

import React from "react";
import Image from "next/image";
import { Check } from "lucide-react";
import { usePlatform } from "@/components/providers/PlatformProvider";

export function WhyChooseUsSection({
  totalListings,
  totalLocations,
}: {
  totalListings: number;
  totalLocations: number;
}) {
  const { t } = usePlatform();

  const pillars = [
    {
      title: "Local Visakhapatnam Market Grounding",
      body: "Active advisory across Sri Nagar, Gajuwaka, Sheela Nagar, Lankelapalem, Anakapalli, and Madhurawada neighborhoods.",
    },
    {
      title: "Transparent Communication",
      body: "Clear distinction between verified records, illustrative sample previews, and price-on-request listings without hidden pressure.",
    },
    {
      title: "Personalized Selection Across Budgets",
      body: "Supporting practical 2 BHK family flats and residential plots alongside bespoke independent homes and coastal villas.",
    },
    {
      title: "Guided Site Visits & End-to-End Coordination",
      body: "Coordinated visits, owner moderation, and structured document checklists from discovery through registration readiness.",
    },
  ];

  return (
    <section className="py-16 lg:py-24 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div className="lg:col-span-6 relative">
          <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-[#123C32]/15 bg-[#0B1512]">
            <Image
              src="/images/living-room.webp"
              alt="Sunlit Indian contemporary residential living room"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="bg-white border border-[#123C32]/12 rounded-xl p-4">
              <p className="font-ui text-2xl font-semibold text-[#123C32]">{totalListings}</p>
              <p className="font-ui text-xs text-[#68766F] mt-0.5">Published Catalog Entries</p>
            </div>
            <div className="bg-white border border-[#123C32]/12 rounded-xl p-4">
              <p className="font-ui text-2xl font-semibold text-[#123C32]">{totalLocations}</p>
              <p className="font-ui text-xs text-[#68766F] mt-0.5">Visakhapatnam Micro-Markets</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div>
            <p className="font-ui text-xs uppercase tracking-[0.2em] text-[#123C32] font-semibold">
              {t("why_eyebrow")}
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#14251F] mt-2">
              {t("why_heading")}
            </h2>
          </div>

          <div className="space-y-4">
            {pillars.map((p) => (
              <div
                key={p.title}
                className="flex items-start gap-3.5 p-4 rounded-xl bg-white border border-[#123C32]/10"
              >
                <span className="w-7 h-7 rounded-full bg-[#123C32] text-[#D9F36B] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-ui text-sm font-semibold text-[#14251F]">{p.title}</h3>
                  <p className="text-sm text-[#68766F] mt-1 leading-relaxed">{p.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
