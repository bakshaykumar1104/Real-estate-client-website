export const BRAND_CONFIG = {
  BRAND_NAME: "AK Groups",
  BRAND_FULL_NAME: "AK Groups & Finance",
  BRAND_TAGLINE: "Beyond Properties. Building Possibilities.",
  BRAND_SHORT_DESCRIPTION: "Discover spaces that elevate the way you live.",
  BUSINESS_TYPE: "Real Estate Marketing and Property Consultancy",

  PRIMARY_CITY: "Visakhapatnam",
  STATE: "Andhra Pradesh",
  COUNTRY: "India",
  CURRENCY: "INR",
  DEFAULT_LANGUAGE: "en" as const,
  SECONDARY_LANGUAGE: "te" as const,

  SERVICE_LOCATIONS: [
    "Gajuwaka",
    "Sheela Nagar",
    "Lankelapalem",
    "Anakapalli",
    "Madhurawada",
    "Visakhapatnam",
  ] as const,

  PROPERTY_CATEGORIES: [
    "Apartments",
    "Independent Houses",
    "Villas",
    "Open Plots",
    "Commercial Properties",
    "Residential Projects",
    "Resale Properties",
    "Rental Properties",
  ] as const,

  COLORS: {
    PRIMARY_COLOR: "#123C32",
    SECONDARY_COLOR: "#D1B16B",
    BACKGROUND_DARK: "#0B1512",
    BACKGROUND_LIGHT: "#F6F4EF",
    SURFACE_COLOR: "#FFFFFF",
    TEXT_DARK: "#14251F",
    TEXT_MUTED: "#68766F",
  },

  TYPOGRAPHY: {
    FONT_HEADING: "Cormorant Garamond",
    FONT_BODY: "Manrope",
    FONT_UI: "Inter",
    FONT_TELUGU: "Noto Sans Telugu",
  },

  CONTACT_PHONE: "+91-9182253245",
  WHATSAPP_NUMBER: "+91-9182253245",
  CONTACT_EMAIL: "digilive4life@gmail.com",
  OFFICE_ADDRESS: "Sri Nagar, Gajuwaka, Visakhapatnam",

  INSTAGRAM_URL: "coming soon!",
  FACEBOOK_URL: "coming soon!",
  YOUTUBE_URL: "coming soon!",

  // Unconfigured business registration details remain null until explicitly entered in Website Settings
  RERA_REGISTRATION: null as string | null,
  GST_NUMBER: null as string | null,

  HERO_HEADLINE: "Find More Than a Home.",
  HERO_ACCENT_TEXT: "Find Your Future.",
  HERO_DESCRIPTION:
    "Explore thoughtfully selected homes, exceptional spaces and opportunities across Visakhapatnam.",

  PRIMARY_CTA: "Explore Properties",
  SECONDARY_CTA: "Schedule a Site Visit",

  WHATSAPP_PREFILL_TEMPLATE:
    "Hello {brandName}, I am interested in Property {propertyCode} ({propertyTitle}). Please provide more information and available site visit timings. Listing: {url}",
} as const;

export function isConfiguredLink(value: string | null | undefined): boolean {
  if (!value) return false;
  const trimmed = value.trim().toLowerCase();
  if (!trimmed || trimmed === "coming soon!" || trimmed === "coming soon" || trimmed === "unconfigured") {
    return false;
  }
  return trimmed.startsWith("http://") || trimmed.startsWith("https://");
}

export function formatPhoneHref(phone: string): string {
  return `tel:${phone.replace(/[^+\d]/g, "")}`;
}

export function formatWhatsAppNumber(phone: string): string {
  return phone.replace(/[^\d]/g, "");
}

export function buildWhatsAppUrl(params: {
  phone?: string;
  brandName?: string;
  propertyCode?: string;
  propertyTitle?: string;
  listingUrl?: string;
  customMessage?: string;
}): string {
  const number = formatWhatsAppNumber(params.phone || BRAND_CONFIG.WHATSAPP_NUMBER);
  let text = params.customMessage;
  if (!text) {
    if (params.propertyCode && params.propertyTitle) {
      text = `Hello ${params.brandName || BRAND_CONFIG.BRAND_NAME}, I am interested in Property ${params.propertyCode} (${params.propertyTitle}). Please provide more information and available site visit timings.${params.listingUrl ? ` Listing link: ${params.listingUrl}` : ""}`;
    } else {
      text = `Hello ${params.brandName || BRAND_CONFIG.BRAND_NAME}, I would like to enquire about properties in ${BRAND_CONFIG.PRIMARY_CITY}.`;
    }
  }
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
