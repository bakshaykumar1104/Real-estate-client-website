"use client";

import React from "react";
import Image from "next/image";
import { usePlatform } from "@/components/providers/PlatformProvider";
import { PhCalendarCheck, PhMapPin, PhShieldCheck } from "@/components/icons/PhosphorIcons";

export function HeroSection({
  onOpenSiteVisit,
  totalPublished = 9,
  totalLocations = 6,
}: {
  onOpenSiteVisit: () => void;
  totalPublished?: number;
  totalLocations?: number;
}) {
  const { lang } = usePlatform();

  return (
    <section className="home-hero bg-[#000000] text-white pt-8 pb-16 sm:pt-10 sm:pb-24 px-4 sm:px-6 lg:px-10">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left Copy Column */}
        <div className="lg:col-span-7 space-y-6">
          {/* Proof Signal Above the Fold */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#181818] border border-white/10 caption-4 text-white/80">
            <PhShieldCheck size={16} className="text-[#D9F36B] shrink-0" />
            <span>
              {lang === "te"
                ? `విశాఖపట్నం ${totalLocations} ప్రాంతాలలో ${totalPublished} ఆస్తుల జాబితా`
                : `${totalPublished} property listings across ${totalLocations} Visakhapatnam areas`}
            </span>
          </div>

          {/* Headline: max-w-[680px], left-to-right gradient #FFFFFF -> #9B9B9B, meaningful line breaks */}
          <h1 className="max-w-[680px] text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-tight bg-gradient-to-r from-[#FFFFFF] to-[#9B9B9B] bg-clip-text text-transparent">
            {lang === "te" ? (
              <>
                విశాఖపట్నం అంతటా
                <br />
                గైడెడ్ ప్రాపర్టీ విజిట్‌లు
              </>
            ) : (
              <>
                Guided property tours
                <br />
                across Visakhapatnam
              </>
            )}
          </h1>

          {/* Subheadline: max-w-[680px] */}
          <p className="max-w-[680px] body-2 text-white/75">
            {lang === "te"
              ? "గాజువాక, షీలా నగర్, మధురవాడ మరియు అనకాపల్లిలో అపార్ట్‌మెంట్లు, స్వతంత్ర ఇళ్లు, విల్లాలు మరియు ఓపెన్ ప్లాట్లను స్పష్టమైన డాక్యుమెంటేషన్ సహాయంతో సందర్శించండి."
              : "Visit verified apartments, independent houses, villas, and open plots across Gajuwaka, Sheela Nagar, Madhurawada, and Anakapalli with clear local documentation support."}
          </p>

          {/* Single Primary CTA */}
          <div className="pt-2 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onOpenSiteVisit}
              className="button-md inline-flex items-center gap-2 py-2 px-3 rounded-xl bg-[#D9F36B] text-[#000000] hover:opacity-90 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] min-h-[44px]"
            >
              <PhCalendarCheck size={18} />
              <span>{lang === "te" ? "సైట్ విజిట్ బుక్ చేయండి" : "Schedule a site visit"}</span>
            </button>

            <span className="inline-flex items-center gap-2 caption-4 text-white/65">
              <PhMapPin size={16} className="text-[#D9F36B] shrink-0" />
              <span>
                {lang === "te" ? "శ్రీ నగర్, గాజువాక సలహా కేంద్రం" : "Sri Nagar, Gajuwaka advisory desk"}
              </span>
            </span>
          </div>
        </div>

        {/* Right Hero Visual */}
        <div className="lg:col-span-5">
            <div className="home-hero__visual rounded-3xl bg-[#181818] border border-white/10 p-3 space-y-3">
            <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#1F1F1F]">
              <Image
                src="/images/hero-architecture.webp"
                alt="Contemporary coastal residential architecture in Visakhapatnam"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </div>
            <div className="px-2 py-1 flex items-center justify-between gap-3 caption-4 text-white/70">
              <span>English &amp; Telugu site coordination</span>
              <span className="text-[#D9F36B]">Zero pressure tours</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}




