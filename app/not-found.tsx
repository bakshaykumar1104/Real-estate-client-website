import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Building2, Phone, Search } from "lucide-react";
import { BRAND_CONFIG, formatPhoneHref } from "@/config/brand";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: `The requested page could not be found on ${BRAND_CONFIG.BRAND_FULL_NAME}. Explore verified properties across ${BRAND_CONFIG.PRIMARY_CITY}.`,
};

export default function NotFound() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-24 text-center space-y-6">
      <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#123C32] text-[#D1B16B] mx-auto shadow-sm">
        <Building2 className="w-7 h-7" />
      </div>

      <div className="space-y-2">
        <p className="font-ui text-xs uppercase tracking-[0.22em] text-[#123C32] font-semibold">
          Error 404
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#14251F]">
          This page is no longer available.
        </h1>
        <p className="text-sm sm:text-base text-[#68766F] max-w-xl mx-auto leading-relaxed">
          The listing or page you are looking for may have moved or been updated. Explore current properties across{" "}
          {BRAND_CONFIG.PRIMARY_CITY} or return to the homepage.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#123C32] text-white hover:bg-[#0B1512] font-ui text-sm font-semibold min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4 text-[#D1B16B]" />
          <span>Back to Home</span>
        </Link>
        <Link
          href="/properties"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#123C32]/25 bg-white text-[#123C32] hover:bg-[#123C32]/5 font-ui text-sm font-semibold min-h-[44px]"
        >
          <Search className="w-4 h-4 text-[#D1B16B]" />
          <span>Explore Properties</span>
        </Link>
        <a
          href={formatPhoneHref(BRAND_CONFIG.CONTACT_PHONE)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#123C32]/20 bg-[#F6F4EF] text-[#14251F] hover:border-[#123C32]/40 font-ui text-sm font-medium min-h-[44px]"
        >
          <Phone className="w-4 h-4 text-[#123C32]" />
          <span>{BRAND_CONFIG.CONTACT_PHONE}</span>
        </a>
      </div>
    </div>
  );
}
