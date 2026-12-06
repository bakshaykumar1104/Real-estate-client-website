"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, MessageSquare } from "lucide-react";
import { usePlatform } from "@/components/providers/PlatformProvider";

export function FinalCtaSection({ onOpenSiteVisit }: { onOpenSiteVisit: () => void }) {
  const { t } = usePlatform();

  return (
    <section className="relative bg-[#0B1512] text-white overflow-hidden py-20 lg:py-28">
      <Image
        src="/images/coastal-neighborhood.webp"
        alt="Visakhapatnam coastal residential evening streetscape"
        fill
        sizes="100vw"
        className="object-cover opacity-45"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0B1512]/95 via-[#0B1512]/75 to-[#0B1512]/65" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 text-center max-w-3xl space-y-6">
        <p className="font-ui text-xs uppercase tracking-[0.22em] text-[#D9F36B] font-semibold">
          AK Groups &amp; Finance • Visakhapatnam
        </p>
        <h2 className="font-editorial text-4xl sm:text-6xl font-semibold leading-tight">
          {t("final_cta_heading")}
        </h2>
        <p className="text-sm sm:text-base text-white/80 max-w-xl mx-auto leading-relaxed">
          Speak with a dedicated property advisor at our Sri Nagar, Gajuwaka desk or explore available properties across coastal Andhra Pradesh.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
          <Link
            href="/properties"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#D9F36B] text-[#0B1512] hover:bg-[#E6FA9C] font-ui text-sm font-semibold transition-colors min-h-[48px]"
          >
            <span>Explore Available Properties</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 border border-white/25 hover:bg-white/18 text-white font-ui text-sm font-medium backdrop-blur-sm min-h-[48px]"
          >
            <MessageSquare className="w-4 h-4 text-[#D9F36B]" />
            <span>Talk to Our Team</span>
          </Link>
          <button
            type="button"
            onClick={onOpenSiteVisit}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-[#D9F36B]/50 text-[#D9F36B] hover:bg-[#D9F36B]/10 font-ui text-sm font-semibold min-h-[48px]"
          >
            <Calendar className="w-4 h-4" />
            <span>Schedule a Site Visit</span>
          </button>
        </div>
      </div>
    </section>
  );
}
