"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BRAND_CONFIG,
  buildWhatsAppUrl,
  formatPhoneHref,
  isConfiguredLink,
} from "@/config/brand";
import { usePlatform } from "@/components/providers/PlatformProvider";
import {
  PhEnvelope,
  PhMapPin,
  PhPhone,
  PhWhatsappLogo,
} from "@/components/icons/PhosphorIcons";

export function SiteFooter() {
  const pathname = usePathname();
  const { settings, isDemoMode } = usePlatform();

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const configuredSocialChannels = [
    { name: "Instagram", value: settings.instagram_url },
    { name: "Facebook", value: settings.facebook_url },
    { name: "YouTube", value: settings.youtube_url },
  ].filter((ch) => isConfiguredLink(ch.value));

  return (
    <footer className="bg-[#000000] text-white py-16 px-4 sm:px-6 lg:px-10">
      <div className="max-w-6xl mx-auto rounded-3xl bg-[#181818] border border-white/10 p-6 sm:p-10 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-3 group"
              aria-label={settings.brand_full_name}
            >
              <Image
                src="/images/ak-crest.webp"
                alt={settings.brand_full_name}
                width={56}
                height={33}
                className="h-9 w-auto object-contain shrink-0"
              />
              <div>
                <p className="heading-6 text-white group-hover:text-[#D9F36B] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
                  {settings.brand_full_name}
                </p>
                <p className="caption-4 text-[#D9F36B]">
                  {settings.brand_tagline}
                </p>
              </div>
            </Link>
            <p className="body-6 text-white/75 max-w-sm">
              {settings.brand_short_description} {BRAND_CONFIG.BUSINESS_TYPE} serving buyers, families,
              and property owners across {BRAND_CONFIG.PRIMARY_CITY}, {BRAND_CONFIG.STATE}.
            </p>
            {configuredSocialChannels.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {configuredSocialChannels.map((ch) => (
                  <a
                    key={ch.name}
                    href={ch.value}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="button-xsm px-3 py-2 rounded-lg border border-white/15 bg-[#272727] text-white hover:bg-[#313131]"
                  >
                    {ch.name}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Explore Links */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="title-5 uppercase tracking-wider text-[#D9F36B]">
              Explore
            </h3>
            <ul className="space-y-2 body-6 text-white/80">
              <li><Link href="/properties" className="hover:text-[#D9F36B]">All Properties</Link></li>
              <li><Link href="/projects" className="hover:text-[#D9F36B]">Residential Projects</Link></li>
              <li><Link href="/sell-property" className="hover:text-[#D9F36B]">Sell Your Property</Link></li>
              <li><Link href="/home-loans" className="hover:text-[#D9F36B]">Home Loan Estimator</Link></li>
              <li><Link href="/compare" className="hover:text-[#D9F36B]">Compare Properties</Link></li>
              <li><Link href="/blog" className="hover:text-[#D9F36B]">Buyer Guides</Link></li>
            </ul>
          </div>

          {/* Property Categories */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="title-5 uppercase tracking-wider text-[#D9F36B]">
              Categories
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 body-6 text-white/80">
              {BRAND_CONFIG.PROPERTY_CATEGORIES.map((cat) => (
                <li key={cat}>
                  <Link
                    href={`/properties?category=${encodeURIComponent(cat)}`}
                    className="hover:text-[#D9F36B]"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Office & Contact */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="title-5 uppercase tracking-wider text-[#D9F36B]">
              Office &amp; Locations
            </h3>
            <div className="space-y-2 body-6 text-white/80">
              <p className="flex items-start gap-2">
                <PhMapPin size={16} className="text-[#D9F36B] shrink-0 mt-0.5" />
                <span>{settings.office_address}</span>
              </p>
              <p className="flex items-center gap-2">
                <PhPhone size={16} className="text-[#D9F36B] shrink-0" />
                <a href={formatPhoneHref(settings.contact_phone)} className="hover:text-[#D9F36B]">
                  {settings.contact_phone}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <PhEnvelope size={16} className="text-[#D9F36B] shrink-0" />
                <a href={`mailto:${settings.contact_email}`} className="hover:text-[#D9F36B] break-all">
                  {settings.contact_email}
                </a>
              </p>
              <a
                href={buildWhatsAppUrl({ phone: settings.whatsapp_number, brandName: settings.brand_name })}
                target="_blank"
                rel="noopener noreferrer"
                className="button-xsm inline-flex items-center gap-2 mt-2 px-3 py-2 rounded-lg bg-[#272727] border border-white/15 text-[#D9F36B] hover:bg-[#313131]"
              >
                <PhWhatsappLogo size={16} />
                <span>WhatsApp Advisory Desk</span>
              </a>
            </div>
            <div className="pt-2 flex flex-wrap gap-3 caption-4 text-white/65">
              {BRAND_CONFIG.SERVICE_LOCATIONS.map((loc) => (
                <Link
                  key={loc}
                  href={`/properties/${loc.toLowerCase().replace(/\s+/g, "-")}`}
                  className="hover:text-[#D9F36B]"
                >
                  {loc}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Legal & Disclaimers */}
        <div className="space-y-4 caption-4 text-white/65">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <p>
              &copy; {new Date().getFullYear()} {settings.brand_full_name}. All rights reserved.
              {settings.rera_registration && (
                <span className="ml-2 text-[#D9F36B]">Registration: {settings.rera_registration}</span>
              )}
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-white">Terms &amp; Conditions</Link>
              <Link href="/about" className="hover:text-white">About Us</Link>
              <Link href="/contact" className="hover:text-white">Contact</Link>
              <Link href="/customer/login" className="hover:text-white">Customer Login</Link>
              <Link href="/login?portal=staff" className="hover:text-white">Staff Login</Link>
            </div>
          </div>

          <p className="caption-5 text-white/55">
            Property Information &amp; Illustrative Media Disclaimer: Dimensions, areas, prices, availability, and specifications shown on this platform are indicative and subject to site verification and registered documentation. Home loan EMI outputs are purely illustrative and actual sanction terms are determined solely by lending banks.
            {isDemoMode &&
              " Currently operating in Demonstration Mode with illustrative sample inventory and local sample storage."}
          </p>
        </div>
      </div>
    </footer>
  );
}
