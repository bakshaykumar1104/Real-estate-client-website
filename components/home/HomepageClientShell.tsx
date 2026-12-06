"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { buildWhatsAppUrl, formatPhoneHref } from "@/config/brand";
import { formatInrCompact } from "@/lib/finance/emi";
import { SiteVisitForm } from "@/components/forms/SiteVisitForm";
import { usePlatform } from "@/components/providers/PlatformProvider";
import { HeroSection } from "./HeroSection";
import { IntelligentSearchPanel } from "./IntelligentSearchPanel";
import { CategoryShowcase } from "./CategoryShowcase";
import { LocationDiscovery } from "./LocationDiscovery";
import { ScrollReveal } from "./ScrollReveal";
import { TaglineReveal } from "./TaglineReveal";
import {
  PhArrowRight,
  PhArrowUpRight,
  PhBuildings,
  PhCalendarCheck,
  PhCaretDown,
  PhCompass,
  PhEnvelope,
  PhMapPin,
  PhPhone,
  PhShieldCheck,
  PhWhatsappLogo,
  PhX,
} from "@/components/icons/PhosphorIcons";
import type { BlogPostRecord, LocationProfile, PublicPropertyDTO } from "@/types/domain";

const BENEFITS = [
  {
    title: "Verified property records",
    detail: "Every listing is checked for locality, facing, built up area, and approval status before you step outside.",
    icon: PhShieldCheck,
  },
  {
    title: "Single desk coordination",
    detail: "Compare flats, independent houses, and open plots across six Visakhapatnam corridors in one guided tour.",
    icon: PhCompass,
  },
  {
    title: "Clear home loan guidance",
    detail: "Review realistic monthly EMI scenarios and bank paperwork checklists alongside your property shortlist.",
    icon: PhBuildings,
  },
  {
    title: "English and Telugu support",
    detail: "Discuss pricing, layout measurements, and registration steps with local advisors in your preferred language.",
    icon: PhMapPin,
  },
];

const BENEFITS_TE = [
  {
    title: "ధృవీకరించబడిన ఆస్తి వివరాలు",
    detail: "మీరు బయలుదేరే ముందే ప్రతి ఆస్తి ప్రాంతం, ముఖద్వారం, విస్తీర్ణం మరియు అనుమతుల వివరాలు తనిఖీ చేయబడతాయి.",
    icon: PhShieldCheck,
  },
  {
    title: "ఒకే డెస్క్ నుండి సమన్వయం",
    detail: "ఒకే గైడెడ్ టూర్‌లో విశాఖపట్నం ఆరు ప్రాంతాలలోని ఫ్లాట్లు, ఇళ్లు మరియు ఓపెన్ ప్లాట్లను పోల్చి చూడండి.",
    icon: PhCompass,
  },
  {
    title: "స్పష్టమైన గృహ రుణ మార్గదర్శనం",
    detail: "మీ షార్ట్‌లిస్ట్‌తో పాటు నెలవారీ EMI అంచనాలు మరియు బ్యాంక్ డాక్యుమెంట్ చెక్‌లిస్ట్‌ను పరిశీలించండి.",
    icon: PhBuildings,
  },
  {
    title: "తెలుగు మరియు ఇంగ్లీష్ సహాయం",
    detail: "ధరలు, కొలతలు మరియు రిజిస్ట్రేషన్ దశల గురించి మీకు నచ్చిన భాషలో స్థానిక సలహాదారులతో మాట్లాడండి.",
    icon: PhMapPin,
  },
];

const STEPS = [
  {
    step: "01",
    title: "Share your preferred corridor",
    detail: "Pick your budget, property type, and preferred Visakhapatnam neighborhoods in two minutes.",
  },
  {
    step: "02",
    title: "Walk shortlisted sites in person",
    detail: "Inspect natural light, road access, and neighborhood surroundings with our Gajuwaka advisory team.",
  },
  {
    step: "03",
    title: "Review deeds and loan options",
    detail: "Examine link documents and bank sanction checklists calmly with zero pressure to commit.",
  },
];

const STEPS_TE = [
  {
    step: "01",
    title: "మీకు నచ్చిన ప్రాంతాన్ని ఎంచుకోండి",
    detail: "రెండు నిమిషాల్లో మీ బడ్జెట్, ఆస్తి రకం మరియు విశాఖపట్నం ప్రాంతాలను తెలియజేయండి.",
  },
  {
    step: "02",
    title: "ఆస్తులను నేరుగా సందర్శించండి",
    detail: "మా గాజువాక సలహా బృందంతో కలిసి గాలి, వెలుతురు, రోడ్డు సౌకర్యం మరియు పరిసరాలను పరిశీలించండి.",
  },
  {
    step: "03",
    title: "పత్రాలు మరియు లోన్ ఎంపికలు చూడండి",
    detail: "ఎలాంటి తొందర లేకుండా లింక్ డాక్యుమెంట్లు మరియు బ్యాంక్ రుణ వివరాలను ప్రశాంతంగా సమీక్షించండి.",
  },
];

const FAQS = [
  {
    q: "How do I schedule a guided site visit in Visakhapatnam?",
    a: "Click Schedule a site visit, choose your preferred date and time slot, and share your phone number. Our Sri Nagar, Gajuwaka desk confirms the route before your visit.",
  },
  {
    q: "Is there any fee for the initial consultation or site tour?",
    a: "No. Initial buyer consultations, shortlist preparation, and guided property inspections carry zero upfront fee and no obligation to buy.",
  },
  {
    q: "Which Visakhapatnam neighborhoods do you cover?",
    a: "We actively serve Gajuwaka, Sheela Nagar, Lankelapalem, Anakapalli, Madhurawada, and central Visakhapatnam.",
  },
  {
    q: "Can I speak with an advisor in Telugu?",
    a: "Yes. Our advisors coordinate site visits, pricing discussions, and documentation checklists in both English and Telugu.",
  },
  {
    q: "Why do some luxury listings show Price on Request?",
    a: "Owners of select properties request private pricing. Public pages and APIs keep those figures confidential and share them only during direct advisory discussions.",
  },
  {
    q: "Do you help verify property documents and home loans?",
    a: "We organize copies of link deeds, encumbrance requests, and sanctioned plan records for your independent legal advocate and coordinate bank loan paperwork.",
  },
  {
    q: "Can property owners list flats, houses, or plots on this platform?",
    a: "Yes. Owners can submit property details and photos through the Sell Your Property page. Every submission enters a moderation queue for review before publication.",
  },
  {
    q: "Are the home loan EMI figures on the site guaranteed?",
    a: "No. EMI estimates are illustrative mathematical calculations. Final interest rates, loan eligibility, and sanction terms are determined solely by lending banks.",
  },
];

export function HomepageClientShell({
  featuredProperties,
  allPropertiesForSelect,
  locations,
  posts,
  countsByCategory,
  countsByLocation,
  totalPublished,
}: {
  featuredProperties: PublicPropertyDTO[];
  allPropertiesForSelect: Array<{ id: string; property_code: string; title_en: string }>;
  locations: LocationProfile[];
  posts: BlogPostRecord[];
  countsByCategory: Record<string, number>;
  countsByLocation: Record<string, number>;
  totalPublished: number;
}) {
  const { settings, lang } = usePlatform();
  const isTe = lang === "te";
  const [visitModalOpen, setVisitModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    if (!visitModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setVisitModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visitModalOpen]);

  const categories = ["All", "Apartments", "Villas", "Independent Houses", "Open Plots"];
  const visibleProperties =
    selectedCategory === "All"
      ? featuredProperties.slice(0, 6)
      : featuredProperties.filter((p) => p.category === selectedCategory).slice(0, 6);

  return (
    <div className="homepage-shell bg-[#000000] text-white">
      {/* 1. HERO (Above the fold) */}
      <HeroSection
        onOpenSiteVisit={() => setVisitModalOpen(true)}
        totalPublished={totalPublished}
        totalLocations={locations.length}
      />
      <IntelligentSearchPanel />
      <CategoryShowcase countsByCategory={countsByCategory} />
      <LocationDiscovery locations={locations} countsByLocation={countsByLocation} />

      {/* 2. PROBLEM TO SOLUTION */}
      <section className="bg-[#181818] py-16 sm:py-20 px-4 sm:px-6 lg:px-10">
        <ScrollReveal className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-[#1F1F1F] border border-white/10 p-6 sm:p-8 space-y-3">
            <span className="caption-3 uppercase tracking-wider text-white/60">
              {isTe ? "సాధారణ సమస్య" : "The common problem"}
            </span>
            <h2 className="heading-4 text-white">
              {isTe ? "చెల్లాచెదురుగా ఉన్న లిస్టింగ్‌లతో సమయం వృథా" : "Scattered listings waste weekends"}
            </h2>
            <p className="body-6 text-white/75">
              {isTe
                ? "పాత పోర్టల్స్, అస్పష్టమైన విస్తీర్ణ కొలతలు మరియు సమన్వయం లేని కాల్స్ వల్ల విశాఖపట్నంలో ఇల్లు ఎంచుకోవడం కష్టమవుతుంది."
                : "Outdated portals, unclear square footage measurements, and uncoordinated broker calls make comparing homes across Visakhapatnam exhausting."}
            </p>
          </div>

          <div className="rounded-2xl bg-[#131209] border border-[#D9F36B]/30 p-6 sm:p-8 space-y-3">
            <span className="caption-3 uppercase tracking-wider text-[#D9F36B]">
              {isTe ? "మా విధానం" : "Our approach"}
            </span>
            <h2 className="heading-4 text-white">
              {isTe ? "సైట్ విజిట్ నుండి డాక్యుమెంట్ల వరకు ఒకే డెస్క్" : "One local desk from tour to deed"}
            </h2>
            <p className="body-6 text-white/80">
              {isTe
                ? `AK Groups & Finance ${locations.length} స్థానిక ప్రాంతాలలోని ధృవీకరించబడిన ఆస్తులను ఎంచుకుని, వరుస సైట్ విజిట్‌లను ఏర్పాటు చేస్తుంది మరియు మీ లీగల్, బ్యాంక్ తనిఖీలకు కావలసిన పత్రాలను సిద్ధం చేస్తుంది.`
                : `AK Groups & Finance curates verified properties across ${locations.length} local micro markets, schedules back to back inspections, and organizes paperwork for your legal and bank checks.`}
            </p>
          </div>
        </ScrollReveal>
      </section>

      {/* 3. BENEFITS */}
      <section className="bg-[#000000] py-16 sm:py-24 px-4 sm:px-6 lg:px-10">
        <div className="max-w-6xl mx-auto space-y-10">
          <ScrollReveal className="max-w-[680px] space-y-3">
            <p className="caption-3 uppercase tracking-wider text-[#D9F36B]">
              {isTe ? "కొనుగోలుదారులు మమ్మల్ని ఎందుకు ఎంచుకుంటారు" : "Why buyers tour with us"}
            </p>
            <h2 className="heading-3 sm:heading-2 text-white">
              {isTe ? "స్పష్టమైన ఆస్తి నిర్ణయాల కోసం రూపొందించబడింది" : "Built for clear property decisions"}
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {(isTe ? BENEFITS_TE : BENEFITS).map((item, idx) => {
              const Icon = item.icon;
              return (
                <ScrollReveal key={item.title} delayMs={idx * 60}>
                  <div className="h-full rounded-2xl bg-[#181818] border border-white/10 p-6 space-y-4 hover:bg-[#1F1F1F] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
                    <div className="w-10 h-10 rounded-lg bg-[#272727] text-[#D9F36B] flex items-center justify-center">
                      <Icon size={20} />
                    </div>
                    <h3 className="heading-5 text-white">{item.title}</h3>
                    <p className="body-6 text-white/75">{item.detail}</p>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. MANDATORY TAGLINE REVEAL SECTION (Part B11) */}
      <TaglineReveal
        lines={
          isTe
            ? ["ఒక్క రూపాయి కూడా చెల్లించే ముందే", "నిజమైన ఇళ్లను నేరుగా పరిశీలించండి."]
            : ["Inspect real homes in person", "before you commit a single rupee."]
        }
      />

      {/* 5. HOW IT WORKS (3 Steps) */}
      <section className="bg-[#181818] py-16 sm:py-24 px-4 sm:px-6 lg:px-10">
        <div className="max-w-6xl mx-auto space-y-10">
          <ScrollReveal className="max-w-[680px] space-y-3">
            <p className="caption-3 uppercase tracking-wider text-[#D9F36B]">
              {isTe ? "ఎలా పనిచేస్తుంది" : "How it works"}
            </p>
            <h2 className="heading-3 sm:heading-2 text-white">
              {isTe ? "మూడు సులభమైన దశల్లో మీ షార్ట్‌లిస్ట్" : "Three calm steps to your shortlist"}
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(isTe ? STEPS_TE : STEPS).map((s, idx) => (
              <ScrollReveal key={s.step} delayMs={idx * 60}>
                <div className="h-full rounded-2xl bg-[#1F1F1F] border border-white/10 p-6 space-y-4">
                  <span className="inline-block px-3 py-1 rounded-lg bg-[#272727] caption-3 text-[#D9F36B]">
                    Step {s.step}
                  </span>
                  <h3 className="heading-5 text-white">{s.title}</h3>
                  <p className="body-6 text-white/75">{s.detail}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6. FEATURED LISTINGS FROM LIVE DATABASE */}
      <section className="bg-[#000000] py-16 sm:py-24 px-4 sm:px-6 lg:px-10">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-[680px] space-y-2">
              <p className="caption-3 uppercase tracking-wider text-[#D9F36B]">
                Current inventory
              </p>
              <h2 className="heading-3 text-white">
                Properties ready for inspection
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`button-xsm py-2 px-3 rounded-lg transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    selectedCategory === cat
                      ? "bg-[#D9F36B] text-[#000000]"
                      : "bg-[#181818] text-white/80 border border-white/10 hover:bg-[#272727]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleProperties.map((prop) => {
              const cover =
                prop.media.find((m) => m.type === "image")?.url || "/images/apartment-exterior.webp";
              const priceText = prop.is_price_on_request
                ? "Price on request"
                : prop.price_unit === "per_month" && prop.price_inr
                  ? `${formatInrCompact(prop.price_inr)} per month`
                  : formatInrCompact(prop.price_inr);

              return (
                <Link
                  key={prop.id}
                  href={`/property/${prop.slug}`}
                  className="group rounded-2xl bg-[#181818] border border-white/10 p-3 flex flex-col justify-between gap-4 hover:bg-[#1F1F1F] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                >
                  <div className="space-y-3">
                    <div className="relative aspect-[16/10] rounded-lg overflow-hidden bg-[#272727]">
                      <Image
                        src={cover}
                        alt={prop.title_en}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                      />
                    </div>
                    <div className="px-1 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 caption-4 text-white/65">
                        <span>{prop.locality}</span>
                        <span className="text-[#D9F36B]">{prop.property_code}</span>
                      </div>
                      <h3 className="title-2 text-white group-hover:text-[#D9F36B] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
                        {prop.title_en}
                      </h3>
                    </div>
                  </div>
                  <div className="px-1 pt-2 flex items-center justify-between gap-2">
                    <span className="body-4 text-white">{priceText}</span>
                    <span className="inline-flex items-center gap-1 caption-3 text-[#D9F36B]">
                      <span>View details</span>
                      <PhArrowUpRight size={14} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <Link
              href="/properties"
              className="button-sm inline-flex items-center gap-2 py-2 px-3 rounded-lg bg-[#272727] text-white hover:bg-[#313131] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            >
              <span>Browse all {totalPublished} properties</span>
              <PhArrowRight size={16} />
            </Link>
            <div className="flex flex-wrap gap-3 caption-4 text-white/65">
              <span>Apartments: {countsByCategory["Apartments"] ?? 0}</span>
              <span>Villas: {countsByCategory["Villas"] ?? 0}</span>
              <span>Open Plots: {countsByCategory["Open Plots"] ?? 0}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 7. SOCIAL PROOF & CORRIDOR COVERAGE */}
      <section className="bg-[#181818] py-16 sm:py-24 px-4 sm:px-6 lg:px-10">
        <div className="max-w-6xl mx-auto space-y-10">
          <ScrollReveal className="max-w-[680px] space-y-3">
            <p className="caption-3 uppercase tracking-wider text-[#D9F36B]">
              Local presence
            </p>
            <h2 className="heading-3 text-white">
              Active across six Visakhapatnam corridors
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl bg-[#1F1F1F] border border-white/10 p-6 space-y-2">
              <p className="heading-3 text-[#D9F36B]">{totalPublished}</p>
              <p className="title-3 text-white">Published property listings</p>
              <p className="caption-2 text-white/70">
                Includes apartments, independent houses, villas, plots, and commercial floors.
              </p>
            </div>
            <div className="rounded-2xl bg-[#1F1F1F] border border-white/10 p-6 space-y-2">
              <p className="heading-3 text-[#D9F36B]">{locations.length}</p>
              <p className="title-3 text-white">Covered micro markets</p>
              <p className="caption-2 text-white/70">
                Gajuwaka, Sheela Nagar, Lankelapalem, Anakapalli, Madhurawada, and Visakhapatnam.
              </p>
            </div>
            <div className="rounded-2xl bg-[#1F1F1F] border border-white/10 p-6 space-y-2">
              <p className="heading-3 text-[#D9F36B]">{posts.length}</p>
              <p className="title-3 text-white">Buyer documentation guides</p>
              <p className="caption-2 text-white/70">
                Practical checklists on link deeds, encumbrance certificates, and EMI planning.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* 8. FAQ (AEO Plain Q&A) */}
      <section className="bg-[#000000] py-16 sm:py-24 px-4 sm:px-6 lg:px-10">
        <div className="max-w-4xl mx-auto space-y-8">
          <ScrollReveal className="max-w-[680px] space-y-3">
            <p className="caption-3 uppercase tracking-wider text-[#D9F36B]">
              Questions answered
            </p>
            <h2 className="heading-3 text-white">
              Frequently asked questions
            </h2>
          </ScrollReveal>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl bg-[#181818] border border-white/10 overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#1F1F1F] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  >
                    <span className="title-3 text-white">{item.q}</span>
                    <PhCaretDown
                      size={18}
                      className={`text-[#D9F36B] shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen ? "rotate-180" : "rotate-0"
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-4">
                      <p className="body-6 text-white/75">{item.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. RISK REVERSAL */}
      <section className="bg-[#181818] py-16 px-4 sm:px-6 lg:px-10">
        <ScrollReveal className="max-w-4xl mx-auto rounded-3xl bg-[#1F1F1F] border border-white/10 p-6 sm:p-10 space-y-4">
          <div className="inline-flex items-center gap-2 caption-3 text-[#D9F36B]">
            <PhShieldCheck size={18} />
            <span>No obligation commitment</span>
          </div>
          <h2 className="heading-4 text-white">
            Tour properties at your pace with zero upfront fee
          </h2>
          <p className="body-6 text-white/75 max-w-[680px]">
            Schedule a visit, inspect the neighborhood and documents, and take the time your family needs. We never charge buyers for initial site visits or EMI coordination, and private seller details stay strictly protected.
          </p>
        </ScrollReveal>
      </section>

      {/* 10. FINAL CTA (Identical to Hero) */}
      <section className="bg-[#000000] py-20 sm:py-24 px-4 sm:px-6 lg:px-10">
        <ScrollReveal className="max-w-4xl mx-auto rounded-3xl bg-[#131209] border border-[#D9F36B]/30 p-8 sm:p-12 text-center space-y-6">
          <h2 className="heading-2 text-3xl sm:text-5xl text-white max-w-[680px] mx-auto">
            {isTe
              ? "విశాఖపట్నంలో మీరు ఎంచుకున్న ఇళ్లను సందర్శించడానికి సిద్ధమా?"
              : "Ready to walk your shortlisted homes in Visakhapatnam?"}
          </h2>
          <p className="body-3 text-white/75 max-w-[680px] mx-auto">
            {isTe
              ? "మీ కుటుంబానికి అనుకూలమైన తేదీ మరియు సమయాన్ని ఎంచుకోండి. మా గాజువాక బృందం విజిట్ రూట్‌ను నిర్ధారిస్తుంది."
              : "Pick a date and time that works for your family. Our Gajuwaka desk confirms the visit route and brings property checklists along."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => setVisitModalOpen(true)}
              className="button-md inline-flex items-center gap-2 py-2 px-3 rounded-xl bg-[#D9F36B] text-[#000000] hover:opacity-90 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] min-h-[44px]"
            >
              <PhCalendarCheck size={18} />
              <span>{isTe ? "సైట్ విజిట్ బుక్ చేయండి" : "Schedule a site visit"}</span>
            </button>
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-6 caption-4 text-white/75">
            <a
              href={formatPhoneHref(settings.contact_phone)}
              className="inline-flex items-center gap-2 hover:text-[#D9F36B]"
            >
              <PhPhone size={16} className="text-[#D9F36B]" />
              <span>{settings.contact_phone}</span>
            </a>
            <a
              href={`mailto:${settings.contact_email}`}
              className="inline-flex items-center gap-2 hover:text-[#D9F36B]"
            >
              <PhEnvelope size={16} className="text-[#D9F36B]" />
              <span>{settings.contact_email}</span>
            </a>
            <a
              href={buildWhatsAppUrl({ phone: settings.whatsapp_number, brandName: settings.brand_name })}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 hover:text-[#D9F36B]"
            >
              <PhWhatsappLogo size={16} className="text-[#D9F36B]" />
              <span>WhatsApp</span>
            </a>
          </div>
        </ScrollReveal>
      </section>

      {/* Accessible Site Visit Booking Modal */}
      {visitModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Schedule a site visit"
          className="fixed inset-0 z-50 bg-[#000000]/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-[#F3F0E6] text-[#14251F] border border-white/20 rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="caption-3 uppercase tracking-wider text-[#123C32]">
                  Guided inspection
                </p>
                <h3 className="heading-4 text-[#14251F]">
                  Schedule a site visit
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setVisitModalOpen(false)}
                aria-label="Close site visit dialog"
                className="p-2 rounded-lg hover:bg-black/5 text-[#14251F]"
              >
                <PhX size={18} />
              </button>
            </div>
            <SiteVisitForm availableProperties={allPropertiesForSelect} />
          </div>
        </div>
      )}
    </div>
  );
}



