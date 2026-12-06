import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { listProjects } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Residential & Plotted Projects",
  description: "Explore residential projects and plotted communities across Visakhapatnam.",
};

export default async function ProjectsPage() {
  const projects = await listProjects();

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-16 space-y-10">
      <div className="border-b border-[#123C32]/12 pb-6 space-y-2">
        <p className="font-ui text-xs uppercase tracking-[0.2em] text-[#123C32] font-semibold">
          Developments &amp; Communities
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#14251F]">
          Residential &amp; Plotted Projects
        </h1>
        <p className="text-sm text-[#68766F] max-w-2xl">
          Showcase projects demonstrating apartment developments and plotted community formats across Visakhapatnam.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {projects.map((proj) => (
          <article
            key={proj.id}
            className="bg-white border border-[#123C32]/15 rounded-2xl overflow-hidden shadow-sm flex flex-col"
          >
            <div className="relative aspect-[16/9] bg-[#0B1512]">
              <Image
                src={proj.hero_image}
                alt={proj.name_en}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute top-4 left-4 flex gap-2">
                <span className="px-3 py-1 rounded-full bg-[#123C32] text-white font-ui text-xs font-semibold capitalize">
                  {proj.status.replace(/_/g, " ")}
                </span>
                {proj.is_demo_sample && (
                  <span className="px-3 py-1 rounded-full bg-[#D9F36B] text-[#0B1512] font-ui text-xs font-semibold">
                    Illustrative Sample
                  </span>
                )}
              </div>
            </div>
            <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <p className="inline-flex items-center gap-1.5 font-ui text-xs font-semibold text-[#123C32]">
                  <MapPin className="w-3.5 h-3.5 text-[#D9F36B]" />
                  {proj.locality}, Visakhapatnam
                </p>
                <h2 className="font-editorial text-3xl font-semibold text-[#14251F]">{proj.name_en}</h2>
                <p className="font-ui text-xs font-semibold text-[#68766F]">
                  {proj.configuration_summary}
                </p>
                <p className="text-sm text-[#14251F]/80 leading-relaxed">{proj.summary_en}</p>
                {proj.approval_info && (
                  <p className="text-xs font-ui text-[#68766F] bg-[#F3F0E6] p-3 rounded-xl">
                    {proj.approval_info}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href={`/properties/${proj.locality_slug}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#123C32] text-white font-ui text-xs font-semibold"
                >
                  <span>Explore {proj.locality} Listings</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#D9F36B]" />
                </Link>
                <Link
                  href={`/contact?topic=${encodeURIComponent(proj.name_en)}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#123C32]/20 text-[#14251F] font-ui text-xs font-semibold"
                >
                  Request Project Dossier
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
