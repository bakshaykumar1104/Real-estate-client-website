import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Building, GraduationCap, Hospital, MapPin, Route, ShoppingBag, Train } from "lucide-react";
import { getLocationBySlug, listPublicProperties } from "@/lib/db/repository";
import { PropertiesExplorer } from "@/components/properties/PropertiesExplorer";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locality: string }>;
}): Promise<Metadata> {
  const { locality } = await params;
  const loc = await getLocationBySlug(locality);
  if (!loc) {
    return {
      title: "Location Not Found",
      description: "The requested Visakhapatnam locality could not be found.",
    };
  }
  return {
    title: loc.seo_title,
    description: loc.seo_description,
  };
}

export default async function LocalityPropertiesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locality: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locality } = await params;
  const loc = await getLocationBySlug(locality);
  if (!loc) {
    notFound();
  }

  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);

  const initialResult = await listPublicProperties({
    locality: loc.slug,
    category: str("category"),
    intent: str("intent"),
    sort: (str("sort") as "featured") || "featured",
    pageSize: 12,
  });

  const highlightBlocks = [
    { label: "Schools & Colleges", items: loc.highlights.schools, icon: GraduationCap },
    { label: "Hospitals & Clinics", items: loc.highlights.hospitals, icon: Hospital },
    { label: "Road Connectivity", items: loc.highlights.connectivity, icon: Route },
    { label: "Transit & Rail", items: loc.highlights.transport, icon: Train },
    { label: "Employment Zones", items: loc.highlights.employment, icon: Building },
    { label: "Daily Essentials", items: loc.highlights.essentials, icon: ShoppingBag },
  ];

  return (
    <div className="space-y-8 pb-10">
      {/* Locality Architectural Header */}
      <section className="bg-[#0B1512] text-white py-12 lg:py-16 border-b border-[#D9F36B]/20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
          <nav aria-label="Breadcrumb" className="text-xs font-ui text-white/65 flex items-center gap-2">
            <Link href="/" className="hover:text-[#D9F36B]">Home</Link>
            <span>/</span>
            <Link href="/locations" className="hover:text-[#D9F36B]">Locations</Link>
            <span>/</span>
            <span className="text-[#D9F36B]">{loc.name_en}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-[#D9F36B]/30 text-xs font-ui text-[#D9F36B]">
                <MapPin className="w-3.5 h-3.5" />
                <span>Visakhapatnam Micro-Market Guide</span>
              </div>
              <h1 className="font-editorial text-4xl sm:text-6xl font-semibold">
                Properties in {loc.name_en}
              </h1>
              <p className="font-ui text-sm text-[#D9F36B]">{loc.tagline_en}</p>
              <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-2xl">
                {loc.description_en}
              </p>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {highlightBlocks.map((block) => {
                const Icon = block.icon;
                return (
                  <div
                    key={block.label}
                    className="bg-white/6 border border-white/12 rounded-xl p-3.5 space-y-1.5"
                  >
                    <p className="inline-flex items-center gap-1.5 font-ui text-xs font-semibold text-[#D9F36B]">
                      <Icon className="w-3.5 h-3.5" />
                      <span>{block.label}</span>
                    </p>
                    <ul className="text-xs text-white/75 space-y-0.5">
                      {block.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <Suspense fallback={<div className="p-10 text-center">Loading {loc.name_en} listings...</div>}>
        <PropertiesExplorer
          initialResult={initialResult}
          lockedLocalitySlug={loc.slug}
          pageTitle={`${loc.name_en} Listings`}
          pageSubtitle={`Browse available homes, plots, and commercial options in ${loc.name_en}.`}
        />
      </Suspense>
    </div>
  );
}
