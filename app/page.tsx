import React from "react";
import type { Metadata } from "next";
import { BRAND_CONFIG } from "@/config/brand";
import {
  getInventoryCounts,
  listLocations,
  listPublicProperties,
  listPublishedBlogPosts,
} from "@/lib/db/repository";
import { HomepageClientShell } from "@/components/home/HomepageClientShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    absolute: `${BRAND_CONFIG.BRAND_FULL_NAME} | ${BRAND_CONFIG.PRIMARY_CITY} Real Estate & Property Advisory`,
  },
  description: BRAND_CONFIG.HERO_DESCRIPTION,
};

export default async function HomePage() {
  const [featuredResult, allResult, counts, locations, posts] = await Promise.all([
    listPublicProperties({ sort: "featured", pageSize: 12 }),
    listPublicProperties({ pageSize: 24 }),
    getInventoryCounts(),
    listLocations(),
    listPublishedBlogPosts(),
  ]);

  const selectOptions = allResult.items.map((p) => ({
    id: p.id,
    property_code: p.property_code,
    title_en: p.title_en,
  }));

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "RealEstateAgent",
        name: BRAND_CONFIG.BRAND_FULL_NAME,
        url: siteUrl,
        telephone: BRAND_CONFIG.CONTACT_PHONE,
        email: BRAND_CONFIG.CONTACT_EMAIL,
        address: {
          "@type": "PostalAddress",
          streetAddress: "Sri Nagar, Gajuwaka",
          addressLocality: BRAND_CONFIG.PRIMARY_CITY,
          addressRegion: BRAND_CONFIG.STATE,
          addressCountry: "IN",
        },
        areaServed: [...BRAND_CONFIG.SERVICE_LOCATIONS],
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "How do I schedule a guided site visit in Visakhapatnam?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Click Schedule a site visit, choose your preferred date and time slot, and share your phone number. Our Sri Nagar, Gajuwaka desk confirms the route before your visit.",
            },
          },
          {
            "@type": "Question",
            name: "Which Visakhapatnam neighborhoods do you cover?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "We actively serve Gajuwaka, Sheela Nagar, Lankelapalem, Anakapalli, Madhurawada, and central Visakhapatnam.",
            },
          },
          {
            "@type": "Question",
            name: "Can I speak with an advisor in Telugu?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. Our advisors coordinate site visits, pricing discussions, and documentation checklists in both English and Telugu.",
            },
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <HomepageClientShell
        featuredProperties={featuredResult.items}
        allPropertiesForSelect={selectOptions}
        locations={locations}
        posts={posts}
        countsByCategory={counts.byCategory}
        countsByLocation={counts.byLocation}
        totalPublished={counts.totalPublished}
      />
    </>
  );
}
