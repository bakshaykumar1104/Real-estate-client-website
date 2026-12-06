import { describe, expect, it } from "vitest";
import { buildInitialSeedData } from "@/lib/db/seed-data";
import { toPublicProperty, toPublicPropertyIfVisible } from "@/lib/privacy/property-projection";

describe("Property Privacy Projection", () => {
  const seed = buildInitialSeedData();
  const privateVilla = seed.properties.find((p) => p.property_code === "AKG-003")!;

  it("strips price_inr and price_per_sqft when is_price_on_request is true", () => {
    expect(privateVilla.price_inr).toBe(24_500_000);
    const dto = toPublicProperty(privateVilla);
    expect(dto.is_price_on_request).toBe(true);
    expect(dto.price_inr).toBeNull();
    expect(dto.price_per_sqft).toBeNull();
    expect(JSON.stringify(dto)).not.toContain("24500000");
  });

  it("never exposes owner contacts or internal staff notes", () => {
    const dto = toPublicProperty(privateVilla) as unknown as Record<string, unknown>;
    expect("owner_name" in dto).toBe(false);
    expect("owner_phone" in dto).toBe(false);
    expect("owner_email" in dto).toBe(false);
    expect("internal_notes" in dto).toBe(false);
    expect(JSON.stringify(dto)).not.toContain("9988776655");
    expect(JSON.stringify(dto)).not.toContain("confidential-seller");
  });

  it("obfuscates exact coordinates when hide_exact_coordinates is enabled", () => {
    const dto = toPublicProperty(privateVilla);
    expect(dto.coordinates_approximate).toBe(true);
    expect(dto.latitude).not.toBe(privateVilla.latitude);
    expect(dto.longitude).not.toBe(privateVilla.longitude);
  });

  it("filters out private documents and hides draft/archived properties", () => {
    const akg001 = seed.properties.find((p) => p.property_code === "AKG-001")!;
    const dto = toPublicProperty(akg001);
    expect(dto.documents.some((d) => d.is_private)).toBe(false);

    const draftClone = { ...akg001, status: "draft" as const };
    expect(toPublicPropertyIfVisible(draftClone)).toBeNull();
    const archivedClone = { ...akg001, status: "archived" as const };
    expect(toPublicPropertyIfVisible(archivedClone)).toBeNull();
  });
});
