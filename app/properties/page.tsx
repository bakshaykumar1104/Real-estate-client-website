import React, { Suspense } from "react";
import type { Metadata } from "next";
import { listPublicProperties } from "@/lib/db/repository";
import { PropertiesExplorer } from "@/components/properties/PropertiesExplorer";

export const metadata: Metadata = {
  title: "Explore Properties in Visakhapatnam",
  description:
    "Search apartments, villas, independent houses, open plots, and commercial properties across Gajuwaka, Sheela Nagar, Lankelapalem, Anakapalli, and Madhurawada.",
};

export default async function PropertiesPage() {
  const initialResult = await listPublicProperties({ pageSize: 100 });

  return (
    <Suspense fallback={<div className="p-12 text-center font-ui text-sm">Loading listings...</div>}>
      <PropertiesExplorer initialResult={initialResult} />
    </Suspense>
  );
}
