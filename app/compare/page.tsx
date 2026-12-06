import React from "react";
import { listPublicProperties } from "@/lib/db/repository";
import { CompareClient } from "@/components/properties/CompareClient";

export default async function ComparePage() {
  const res = await listPublicProperties({ pageSize: 100 });
  return <CompareClient allProperties={res.items} />;
}
