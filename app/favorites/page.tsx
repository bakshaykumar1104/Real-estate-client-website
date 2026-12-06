import React from "react";
import { listPublicProperties } from "@/lib/db/repository";
import { FavoritesClient } from "@/components/properties/FavoritesClient";

export default async function FavoritesPage() {
  const res = await listPublicProperties({ pageSize: 100 });
  return <FavoritesClient allProperties={res.items} />;
}
