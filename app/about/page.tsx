import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Building2, CheckCircle2, Mail, MapPin, Phone } from "lucide-react";
import { BRAND_CONFIG, formatPhoneHref } from "@/config/brand";
import { getWebsiteSettings } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about AK Groups & Finance, a Visakhapatnam real estate marketing and property consultancy serving families, investors, and property owners.",
};

export default async function AboutPage() {
  const settings = await getWebsiteSettings();

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-16 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="font-ui text-xs uppercase tracking-[0.2em] text-[#123C32] font-semibold">
            About Our Practice
          </p>
          <h1 className="font-editorial text-4xl sm:text-6xl font-semibold text-[#14251F] leading-tight">
            {settings.brand_full_name}
          </h1>
          <p className="font-editorial text-2xl italic text-[#123C32]">
            {settings.brand_tagline}
          </p>
          <p className="text-sm sm:text-base text-[#14251F]/80 leading-relaxed">
            Based in Sri Nagar, Gajuwaka, Visakhapatnam, {settings.brand_full_name} operates as a dedicated {BRAND_CONFIG.BUSINESS_TYPE}. We support everyday homebuyers, families upgrading to independent residences, and owners looking to market or sell residential and commercial properties across coastal Andhra Pradesh.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs font-ui">
            <div className="p-4 rounded-xl bg-white border border-[#123C32]/12 space-y-1">
              <p className="font-semibold text-[#123C32] flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#D9F36B]" />
                Office Location
              </p>
              <p className="text-[#68766F]">{settings.office_address}</p>
            </div>
            <div className="p-4 rounded-xl bg-white border border-[#123C32]/12 space-y-1">
              <p className="font-semibold text-[#123C32] flex items-center gap-1.5">
                <Phone className="w-4 h-4 text-[#D9F36B]" />
                Direct Advisory Line
              </p>
              <a href={formatPhoneHref(settings.contact_phone)} className="text-[#14251F] hover:underline">
                {settings.contact_phone}
              </a>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              href="/properties"
              className="px-6 py-3 rounded-xl bg-[#123C32] text-white font-ui text-xs font-semibold"
            >
              Browse Listings
            </Link>
            <Link
              href="/contact"
              className="px-6 py-3 rounded-xl border border-[#123C32]/25 text-[#14251F] font-ui text-xs font-semibold"
            >
              Contact Advisory Team
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 relative aspect-[16/11] rounded-2xl overflow-hidden border border-[#123C32]/15 bg-[#0B1512]">
          <Image
            src="/images/hero-architecture.webp"
            alt="Visakhapatnam coastal architectural context"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      </div>

      <section className="bg-white border border-[#123C32]/12 rounded-2xl p-6 sm:p-10 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-2">
          <Building2 className="w-6 h-6 text-[#123C32]" />
          <h2 className="font-editorial text-2xl font-semibold">Balanced Inventory</h2>
          <p className="text-sm text-[#68766F] leading-relaxed">
            Dedicated attention to approachable family flats and residential plots alongside premium coastal villas and commercial spaces.
          </p>
        </div>
        <div className="space-y-2">
          <CheckCircle2 className="w-6 h-6 text-[#123C32]" />
          <h2 className="font-editorial text-2xl font-semibold">Honest Disclosures</h2>
          <p className="text-sm text-[#68766F] leading-relaxed">
            Clear visibility of verified details vs illustrative concepts, respectful handling of owner privacy, and straightforward pricing communication.
          </p>
        </div>
        <div className="space-y-2">
          <Mail className="w-6 h-6 text-[#123C32]" />
          <h2 className="font-editorial text-2xl font-semibold">Advisory Desk</h2>
          <p className="text-sm text-[#68766F] leading-relaxed">
            {settings.rera_registration
              ? `Registration Number: ${settings.rera_registration}. `
              : "Dedicated property consultancy and documentation coordination across Visakhapatnam. "}
            Write to us at{" "}
            <a href={`mailto:${settings.contact_email}`} className="text-[#123C32] font-medium hover:underline break-all">
              {settings.contact_email}
            </a>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
