import type { ListingIntent, PropertyCategory } from "@/types/domain";

export interface ParsedSearchQuery {
  intent?: ListingIntent;
  category?: PropertyCategory;
  localitySlug?: string;
  localityLabel?: string;
  bedrooms?: number;
  minPriceInr?: number;
  maxPriceInr?: number;
  readyToMove?: boolean;
  keywordQuery?: string;
  confidence: "high" | "partial" | "low";
  interpretedTokens: string[];
}

const LOCALITY_MATCHERS: Array<{ slug: string; label: string; patterns: RegExp[] }> = [
  { slug: "gajuwaka", label: "Gajuwaka", patterns: [/\bgajuwaka\b/i, /\bsri\s*nagar\b/i] },
  { slug: "sheela-nagar", label: "Sheela Nagar", patterns: [/\bsheela\s*nagar\b/i, /\bsheelanagar\b/i] },
  { slug: "lankelapalem", label: "Lankelapalem", patterns: [/\blankelapalem\b/i] },
  { slug: "anakapalli", label: "Anakapalli", patterns: [/\banakapall[iy]\b/i] },
  { slug: "madhurawada", label: "Madhurawada", patterns: [/\bmadhurawada\b/i, /\bpm\s*palem\b/i] },
  { slug: "visakhapatnam", label: "Visakhapatnam", patterns: [/\bvisakhapatnam\b/i, /\bvizag\b/i, /\bmvp\b/i] },
];

const CATEGORY_MATCHERS: Array<{ category: PropertyCategory; patterns: RegExp[] }> = [
  { category: "Apartments", patterns: [/\bflat(s)?\b/i, /\bapartment(s)?\b/i] },
  { category: "Villas", patterns: [/\bvilla(s)?\b/i, /\bduplex\b/i] },
  { category: "Independent Houses", patterns: [/\bindependent\s*house(s)?\b/i, /\bindividual\s*house(s)?\b/i, /\bhouse(s)?\b/i] },
  { category: "Open Plots", patterns: [/\bopen\s*plot(s)?\b/i, /\bplot(s)?\b/i, /\bland\b/i, /\bvuda\b/i, /\bvmrda\b/i] },
  { category: "Commercial Properties", patterns: [/\bcommercial\b/i, /\boffice\b/i, /\bshop(s)?\b/i, /\bshowroom\b/i, /\bretail\b/i] },
  { category: "Residential Projects", patterns: [/\bproject(s)?\b/i, /\bgated\s*community\b/i, /\bnew\s*launch\b/i] },
];

function parseIndianAmount(rawNumber: string, unit: string): number {
  const value = parseFloat(rawNumber.replace(/,/g, ""));
  if (!Number.isFinite(value)) return 0;
  const normalizedUnit = unit.toLowerCase();
  if (normalizedUnit.startsWith("cr")) return Math.round(value * 10_000_000);
  if (normalizedUnit.startsWith("l") || normalizedUnit === "lac" || normalizedUnit === "lakh" || normalizedUnit === "lakhs") {
    return Math.round(value * 100_000);
  }
  if (normalizedUnit === "k" || normalizedUnit.startsWith("thousand")) {
    return Math.round(value * 1_000);
  }
  return Math.round(value);
}

/**
 * Deterministic natural-language search extractor requiring zero external AI APIs.
 * Example: "Show me 3 BHK flats under ₹60 lakh near Gajuwaka."
 */
export function parseNaturalLanguageSearch(rawQuery: string): ParsedSearchQuery {
  const query = rawQuery.trim();
  if (!query) {
    return { confidence: "low", interpretedTokens: [] };
  }

  const result: ParsedSearchQuery = {
    confidence: "low",
    interpretedTokens: [],
  };
  let matches = 0;

  // 1. Intent
  if (/\b(rent|lease|for\s*rent|monthly)\b/i.test(query)) {
    result.intent = "rent";
    result.interpretedTokens.push("Mode: Rent");
    matches++;
  } else if (/\b(new\s*project(s)?|upcoming|pre-launch)\b/i.test(query)) {
    result.intent = "new_project";
    result.interpretedTokens.push("Mode: New Projects");
    matches++;
  }

  // 2. Bedrooms (e.g., "3 BHK", "2bhk", "3 bedroom")
  const bhkMatch = query.match(/\b([1-6])\s*(?:bhk|bed(?:room)?s?)\b/i);
  if (bhkMatch) {
    result.bedrooms = Number(bhkMatch[1]);
    result.interpretedTokens.push(`${result.bedrooms} BHK`);
    matches++;
  }

  // 3. Category
  for (const matcher of CATEGORY_MATCHERS) {
    if (matcher.patterns.some((rx) => rx.test(query))) {
      result.category = matcher.category;
      result.interpretedTokens.push(`Type: ${matcher.category}`);
      if (matcher.category === "Open Plots" && !result.intent) {
        result.intent = "plot";
      }
      matches++;
      break;
    }
  }

  // 4. Locality
  for (const loc of LOCALITY_MATCHERS) {
    if (loc.patterns.some((rx) => rx.test(query))) {
      result.localitySlug = loc.slug;
      result.localityLabel = loc.label;
      result.interpretedTokens.push(`Area: ${loc.label}`);
      matches++;
      break;
    }
  }

  // 5. Budget / Price extraction
  const underMatch = query.match(
    /\b(?:under|below|max(?:imum)?|up\s*to|within|less\s*than)\s*(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*(crores?|cr|lakhs?|lacs?|l|k|thousands?)?\b/i
  );
  if (underMatch) {
    const amount = parseIndianAmount(underMatch[1], underMatch[2] || (Number(underMatch[1]) < 500 ? "lakh" : ""));
    if (amount > 0) {
      result.maxPriceInr = amount;
      result.interpretedTokens.push(`Max Budget: ₹${underMatch[1]} ${underMatch[2] || "Lakh"}`);
      matches++;
    }
  }

  const aboveMatch = query.match(
    /\b(?:above|over|min(?:imum)?|from|starting)\s*(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*(crores?|cr|lakhs?|lacs?|l|k|thousands?)?\b/i
  );
  if (aboveMatch) {
    const amount = parseIndianAmount(aboveMatch[1], aboveMatch[2] || (Number(aboveMatch[1]) < 500 ? "lakh" : ""));
    if (amount > 0) {
      result.minPriceInr = amount;
      result.interpretedTokens.push(`Min Budget: ₹${aboveMatch[1]} ${aboveMatch[2] || "Lakh"}`);
      matches++;
    }
  }

  const rangeMatch = query.match(
    /(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*(crores?|cr|lakhs?|lacs?|l)?\s*(?:-|to)\s*(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*(crores?|cr|lakhs?|lacs?|l)\b/i
  );
  if (rangeMatch) {
    const unitB = rangeMatch[4];
    const unitA = rangeMatch[2] || unitB;
    result.minPriceInr = parseIndianAmount(rangeMatch[1], unitA);
    result.maxPriceInr = parseIndianAmount(rangeMatch[3], unitB);
    result.interpretedTokens.push(`Budget: ₹${rangeMatch[1]} ${unitA} – ₹${rangeMatch[3]} ${unitB}`);
    matches++;
  }

  // 6. Ready to move
  if (/\bready\s*(?:to)?\s*move\b/i.test(query)) {
    result.readyToMove = true;
    result.interpretedTokens.push("Status: Ready to Move");
    matches++;
  }

  if (matches >= 2) {
    result.confidence = "high";
  } else if (matches === 1) {
    result.confidence = "partial";
  } else {
    result.confidence = "low";
    result.keywordQuery = query;
  }

  return result;
}
