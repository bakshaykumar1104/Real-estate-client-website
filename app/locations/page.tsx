import React from "react";
import type { Metadata } from "next";
import { getInventoryCounts, listLocations } from "@/lib/db/repository";
import { LocationDiscovery } from "@/components/home/LocationDiscovery";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Locations Across Visakhapatnam",
  description:
    "Discover property opportunities across Gajuwaka, Sheela Nagar, Lankelapalem, Anakapalli, Madhurawada, and Visakhapatnam.",
};

export default async function LocationsIndexPage() {
  const [locations, counts] = await Promise.all([listLocations(), getInventoryCounts()]);
  return <LocationDiscovery locations={locations} countsByLocation={counts.byLocation} />;
}
