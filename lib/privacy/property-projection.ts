import type { PropertyRecord, PropertyStatus, PublicPropertyDTO } from "@/types/domain";

export const PUBLIC_VISIBLE_STATUSES: ReadonlySet<PropertyStatus> = new Set([
  "published",
  "available",
  "under_negotiation",
  "reserved",
  "sold",
  "rented",
]);

/**
 * Rounds coordinates to ~1.1km locality zone when exact property location is marked private.
 */
function obfuscateCoordinate(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Converts a full internal PropertyRecord into a strictly sanitized PublicPropertyDTO.
 * Enforces:
 * - Price-on-Request hiding (price_inr & price_per_sqft become null; never sent to client/HTML/JSON-LD)
 * - Negotiability privacy (null unless show_negotiability === true)
 * - Owner contact & internal notes stripping
 * - Private document filtering
 * - Approximate coordinates when hide_exact_coordinates === true
 */
export function toPublicProperty(record: PropertyRecord): PublicPropertyDTO {
  const priceHidden = Boolean(record.is_price_on_request);
  const publicPrice = priceHidden ? null : record.price_inr;
  const areaForSqFt = record.built_up_area_sqft || record.carpet_area_sqft || (record.plot_area_sqyd ? record.plot_area_sqyd * 9 : null);
  const pricePerSqft =
    !priceHidden && publicPrice && areaForSqFt && areaForSqFt > 0 && record.price_unit === "total"
      ? Math.round(publicPrice / areaForSqFt)
      : null;

  return {
    id: record.id,
    property_code: record.property_code,
    slug: record.slug,
    title_en: record.title_en,
    title_te: record.title_te,
    description_en: record.description_en,
    description_te: record.description_te,
    category: record.category,
    listing_intent: record.listing_intent,
    transaction_type: record.transaction_type,
    status: record.status,
    featured: record.featured,
    is_demo_sample: record.is_demo_sample,
    is_verified_listing: record.is_verified_listing,

    city: record.city,
    locality: record.locality,
    locality_slug: record.locality_slug,
    address_summary: record.address_summary,
    latitude: record.hide_exact_coordinates ? obfuscateCoordinate(record.latitude) : record.latitude,
    longitude: record.hide_exact_coordinates ? obfuscateCoordinate(record.longitude) : record.longitude,
    coordinates_approximate: record.hide_exact_coordinates,

    is_price_on_request: priceHidden,
    price_inr: publicPrice,
    price_per_sqft: pricePerSqft,
    price_negotiable: record.show_negotiability ? record.price_negotiable : null,
    price_unit: record.price_unit,

    bedrooms: record.bedrooms,
    bathrooms: record.bathrooms,
    built_up_area_sqft: record.built_up_area_sqft,
    carpet_area_sqft: record.carpet_area_sqft,
    plot_area_sqyd: record.plot_area_sqyd,
    facing: record.facing,
    floor_number: record.floor_number,
    total_floors: record.total_floors,
    parking_spaces: record.parking_spaces,
    has_lift: record.has_lift,
    balconies: record.balconies,
    furnishing: record.furnishing,
    construction_status: record.construction_status,
    construction_year: record.construction_year,
    availability_label_en: record.availability_label_en,
    availability_label_te: record.availability_label_te,

    loan_assistance_available: record.loan_assistance_available,
    approval_info: record.approval_info,
    virtual_tour_url: record.virtual_tour_url,
    project_id: record.project_id,

    amenities: [...record.amenities],
    specifications: { ...record.specifications },
    nearby_highlights: [...record.nearby_highlights],
    media: [...record.media].sort((a, b) => a.sort_order - b.sort_order),
    documents: record.documents.filter((doc) => !doc.is_private),

    views_count: record.views_count,
    created_at: record.created_at,
    updated_at: record.updated_at,
  };
}

export function toPublicPropertyIfVisible(record: PropertyRecord | null | undefined): PublicPropertyDTO | null {
  if (!record || !PUBLIC_VISIBLE_STATUSES.has(record.status)) {
    return null;
  }
  return toPublicProperty(record);
}
