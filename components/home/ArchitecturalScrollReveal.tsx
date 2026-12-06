"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePlatform } from "@/components/providers/PlatformProvider";

const CHAPTERS = [
  {
    step: "01",
    title: "Coastal Corridor Surroundings",
    caption: "Elevated view across hills, tree-lined avenues, and coastal highway connectivity.",
    image: "/images/corridor-aerial.webp",
  },
  {
    step: "02",
    title: "Exterior Architectural Elevation",
    caption: "Board-formed concrete, natural sandstone, and deep recessed terraces built for coastal light.",
    image: "/images/hero-architecture.webp",
  },
  {
    step: "03",
    title: "Neighborhood & Arrival",
    caption: "Calm tree-shaded streetscapes connecting residential pockets toward the sea horizon.",
    image: "/images/coastal-neighborhood.webp",
  },
  {
    step: "04",
    title: "Daylit Living Room",
    caption: "Cross-ventilated living areas opening directly onto planted green balconies.",
    image: "/images/living-room.webp",
  },
  {
    step: "05",
    title: "Modular Kitchen & Dining",
    caption: "Warm walnut joinery, honed quartz worktops, and practical utility layout.",
    image: "/images/kitchen-dining.webp",
  },
  {
    step: "06",
    title: "Private Villa Courtyard",
    caption: "Blue-hour illumination across landscaped driveways and timber soffits.",
    image: "/images/independent-villa.webp",
  },
  {
    step: "07",
    title: "Twilight Showcase",
    caption: "Seamless indoor-outdoor terrace living framed against evening hills.",
    image: "/images/signature-villa-twilight.webp",
  },
];

export function ArchitecturalScrollReveal() {
  const { t } = usePlatform();
  const [activeChapter, setActiveChapter] = useState(0);
  const current = CHAPTERS[activeChapter] || CHAPTERS[0];

  function prevChapter() {
    setActiveChapter((i) => (i - 1 + CHAPTERS.length) % CHAPTERS.length);
  }

  function nextChapter() {
    setActiveChapter((i) => (i + 1) % CHAPTERS.length);
  }

  return (
    <section
      aria-label="Signature architectural walkthrough"
      data-testid="architectural-walkthrough"
      className="bg-[#0B1512] text-white py-16 lg:py-24"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="font-ui text-xs uppercase tracking-[0.2em] text-[#D9F36B] font-semibold">
              {t("reveal_eyebrow")}
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl font-semibold mt-1">
              {t("reveal_heading")}
            </h2>
          </div>
          <div className="flex items-center gap-3 font-ui text-xs text-white/80">
            <span className="px-3 py-1.5 rounded-full bg-white/8 border border-white/15">
              Illustrative Architectural Gallery • Stage {current.step} of 0{CHAPTERS.length}
            </span>
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={prevChapter}
                aria-label="Previous architectural chapter"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextChapter}
                aria-label="Next architectural chapter"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Crisp Architectural Image Viewport */}
          <div className="lg:col-span-8 relative aspect-[16/9] rounded-2xl overflow-hidden border border-[#D9F36B]/25 bg-[#123C32]/30 shadow-2xl">
            <Image
              key={current.image}
              src={current.image}
              alt={`${current.title} — ${current.caption}`}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 66vw"
              className="object-cover"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 sm:p-6 bg-gradient-to-t from-[#0B1512]/90 via-[#0B1512]/40 to-transparent">
              <p className="font-ui text-xs uppercase tracking-widest text-[#D9F36B]">
                Chapter {current.step} of 0{CHAPTERS.length}
              </p>
              <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-white mt-0.5">
                {current.title}
              </h3>
              <p className="text-xs sm:text-sm text-white/80 mt-1 max-w-xl">{current.caption}</p>
            </div>
          </div>

          {/* Interactive Chapter Selector */}
          <div className="lg:col-span-4 space-y-2">
            {CHAPTERS.map((ch, idx) => {
              const active = idx === activeChapter;
              return (
                <button
                  key={ch.step}
                  type="button"
                  onClick={() => setActiveChapter(idx)}
                  aria-pressed={active}
                  className={`w-full text-left p-3.5 rounded-xl border transition-colors ${
                    active
                      ? "bg-[#123C32]/85 border-[#D9F36B]/60 text-white"
                      : "bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-ui text-xs font-semibold text-[#D9F36B]">
                      {ch.step} — {ch.title}
                    </span>
                  </div>
                  {active && (
                    <p className="text-xs text-white/85 mt-1 leading-relaxed">{ch.caption}</p>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
