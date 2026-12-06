"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Megaphone } from "lucide-react";
import { usePlatform } from "@/components/providers/PlatformProvider";

export function SellPropertyCta() {
  const { t } = usePlatform();

  const steps = [
    "Share property specifications, neighborhood, and expected terms via our owner form.",
    "Our advisory desk verifies details during moderation before any listing goes live.",
    "Connect with screened buyers through coordinated site visits and structured follow-ups.",
  ];

  return (
    <section className="py-14 lg:py-20 bg-white border-y border-[#123C32]/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="bg-[#F3F0E6] border border-[#123C32]/15 rounded-3xl p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="font-ui text-xs uppercase tracking-[0.2em] text-[#123C32] font-semibold">
              {t("sell_eyebrow")}
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#14251F]">
              {t("sell_heading")}
            </h2>
            <p className="text-sm sm:text-base text-[#68766F] max-w-2xl leading-relaxed">
              Submit your residential home, apartment, commercial unit, or open plot with confidence. Every owner submission enters a private moderation queue—never auto-published without your review.
            </p>
            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link
                href="/sell-property"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#123C32] text-white hover:bg-[#0B1512] font-ui text-sm font-semibold transition-colors min-h-[48px]"
              >
                <span>Sell Your Property</span>
                <ArrowRight className="w-4 h-4 text-[#D9F36B]" />
              </Link>
              <Link
                href="/contact?service=marketing_assistance"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-[#123C32]/25 text-[#123C32] hover:bg-[#123C32]/5 font-ui text-sm font-semibold transition-colors min-h-[48px]"
              >
                <Megaphone className="w-4 h-4 text-[#D9F36B]" />
                <span>Request Property Marketing Assistance</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#123C32]/12 rounded-2xl p-6 space-y-4">
            <p className="font-ui text-xs uppercase tracking-[0.16em] text-[#123C32] font-semibold">
              Moderation &amp; Listing Process
            </p>
            <ol className="space-y-3.5">
              {steps.map((step, i) => (
                <li key={step} className="flex items-start gap-3 text-sm text-[#14251F]">
                  <span className="w-6 h-6 rounded-full bg-[#123C32]/10 text-[#123C32] font-ui text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
            <p className="flex items-center gap-2 text-xs font-ui text-[#68766F] pt-2 border-t border-[#123C32]/10">
              <CheckCircle2 className="w-4 h-4 text-[#123C32] shrink-0" />
              <span>Owner phone numbers stay confidential during public display.</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
