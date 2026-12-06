import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BRAND_CONFIG } from "@/config/brand";
import { getPublicPropertyBySlug, listPublicProperties } from "@/lib/db/repository";
import { PropertyDetailView } from "@/components/properties/PropertyDetailView";

export async function generateStaticParams() {
  const res = await listPublicProperties({ pageSize: 100 });
  return res.items.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const property = await getPublicPropertyBySlug(slug);
  if (!property) {
    return {
      title: "Property Not Found",
      description: "The requested property listing could not be found.",
    };
  }
  const cover = property.media.find((m) => m.type === "image")?.url || "/images/apartment-exterior.webp";
  return {
    title: `${property.title_en} (${property.property_code})`,
    description: property.description_en.slice(0, 155),
    openGraph: {
      title: `${property.title_en} | ${BRAND_CONFIG.BRAND_NAME}`,
      description: property.description_en.slice(0, 155),
      images: [{ url: cover }],
    },
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const property = await getPublicPropertyBySlug(slug);
  if (!property) {
    notFound();
  }

  const similarResult = await listPublicProperties({
    locality: property.locality_slug,
    pageSize: 6,
  });
  const similar = similarResult.items.filter((p) => p.id !== property.id).slice(0, 3);

  // Strict privacy: JSON-LD NEVER emits price when is_price_on_request is true, and never exposes owner contacts!
  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: property.title_en,
    description: property.description_en,
    identifier: property.property_code,
    url: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/property/${property.slug}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: property.locality,
      addressRegion: BRAND_CONFIG.STATE,
      addressCountry: "IN",
    },
  };

  if (!property.is_price_on_request && property.price_inr !== null) {
    jsonLd.offers = {
      "@type": "Offer",
      price: property.price_inr,
      priceCurrency: "INR",
    };
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PropertyDetailView property={property} similarProperties={similar} />
    </>
  );
}
