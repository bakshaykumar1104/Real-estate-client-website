"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  FileCheck2,
  Home,
  Landmark,
  MapPin,
  Megaphone,
  TrendingUp,
} from "lucide-react";
import { usePlatform } from "@/components/providers/PlatformProvider";

const SERVICES = [
  {
    title: "Property Buying Assistance",
    description:
      "Shortlisting suitable apartments, independent houses, and plots matched to your family budget, commute, and spatial requirements.",
    href: "/contact?service=general_enquiry",
    cta: "Request Buyer Consultation",
    icon: Home,
  },
  {
    title: "Property Selling Assistance",
    description:
      "Structured owner onboarding, fair neighborhood pricing positioning, and moderated listing publication to connect with serious buyers.",
    href: "/sell-property",
    cta: "Submit Your Property",
    icon: MapPin,
  },
  {
    title: "Real Estate Marketing",
    description:
      "Editorial photography framing, digital campaign readiness, and structured lead tracking for residential projects and private properties.",
    href: "/contact?service=marketing_assistance",
    cta: "Enquire About Marketing",
    icon: Megaphone,
  },
  {
    title: "Site Visit Coordination",
    description:
      "Scheduled guided property inspections across Gajuwaka, Sheela Nagar, Madhurawada, Lankelapalem, and Anakapalli.",
    href: "/contact?service=site_visit#site-visit-form",
    cta: "Book a Site Visit",
    icon: Compass,
  },
  {
    title: "Home Loan Assistance",
    description:
      "Coordinating banking introductions and loan document preparation alongside realistic EMI planning—subject to lender terms.",
    href: "/home-loans",
    cta: "Estimate EMI & Loan Help",
    icon: Landmark,
  },
  {
    title: "Property Documentation Coordination",
    description:
      "Organizing copies of link deeds, EC requests, and sanctioned plan records for your independent legal advocate's review.",
    href: "/contact?service=general_enquiry&topic=documentation",
    cta: "Coordinate Document Checklist",
    icon: FileCheck2,
  },
  {
    title: "Investment-Oriented Property Discovery",
    description:
      "Objective evaluation of emerging Visakhapatnam corridors and infrastructure links without speculative return guarantees.",
    href: "/properties?category=Open%20Plots",
    cta: "Explore Growth Corridors",
    icon: TrendingUp,
  },
] as const;

export function ServicesSection() {
  const { t } = usePlatform();

  return (
    <section className="py-16 lg:py-24 bg-[#123C32] text-white">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="max-w-2xl mb-12">
          <p className="font-ui text-xs uppercase tracking-[0.2em] text-[#D9F36B] font-semibold">
            {t("services_eyebrow")}
          </p>
          <h2 className="font-editorial text-3xl sm:text-5xl font-semibold mt-2">
            {t("services_heading")}
          </h2>
          <p className="text-sm sm:text-base text-white/75 mt-3 leading-relaxed">
            Whether purchasing a first family flat or positioning a residential asset, every stage is guided with clarity and practical local coordination.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((svc) => {
            const Icon = svc.icon;
            return (
              <div
                key={svc.title}
                className="bg-[#0B1512]/55 border border-white/12 rounded-2xl p-6 flex flex-col justify-between gap-5 hover:border-[#D9F36B]/50 transition-colors"
              >
                <div className="space-y-3">
                  <span className="w-11 h-11 rounded-xl bg-[#D9F36B]/15 border border-[#D9F36B]/30 text-[#D9F36B] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </span>
                  <h3 className="font-editorial text-2xl font-semibold text-white">{svc.title}</h3>
                  <p className="text-sm text-white/75 leading-relaxed">{svc.description}</p>
                </div>

                <Link
                  href={svc.href}
                  className="inline-flex items-center gap-2 font-ui text-xs font-semibold text-[#D9F36B] hover:text-white pt-2"
                >
                  <span>{svc.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
