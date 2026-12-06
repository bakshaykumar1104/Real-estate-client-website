import { z } from "zod";

export function sanitizeText(value: string): string {
  return value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/[<>]/g, "")
    .trim();
}

export const indianPhoneRegex = /^(\+91[\s-]?)?[6-9]\d{9}$/;

export const enquiryInputSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(120, "Name is too long.")
    .transform(sanitizeText),
  phone: z
    .string()
    .trim()
    .regex(indianPhoneRegex, "Enter a valid 10-digit Indian mobile number.")
    .transform((v) => v.replace(/\s+/g, "")),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .optional()
    .or(z.literal("")),
  preferred_contact_method: z.enum(["phone", "whatsapp", "email"]).default("phone"),
  preferred_language: z.enum(["en", "te"]).default("en"),
  property_id: z.string().trim().optional().nullable(),
  property_code: z.string().trim().optional().nullable(),
  property_title: z.string().trim().optional().nullable(),
  budget_range: z.string().trim().max(80).optional().nullable().transform((v) => (v ? sanitizeText(v) : null)),
  preferred_location: z.string().trim().max(120).optional().nullable().transform((v) => (v ? sanitizeText(v) : null)),
  message: z.string().trim().max(1500).default("").transform(sanitizeText),
  form_type: z
    .enum([
      "general_enquiry",
      "property_enquiry",
      "site_visit",
      "callback",
      "home_loan",
      "sell_property",
      "marketing_assistance",
    ])
    .default("general_enquiry"),
  consent_accepted: z.boolean().refine((v) => v === true, {
    message: "Please confirm consent so our team can contact you.",
  }),
  utm_source: z.string().trim().max(100).optional().nullable(),
  utm_medium: z.string().trim().max(100).optional().nullable(),
  utm_campaign: z.string().trim().max(120).optional().nullable(),
  landing_page: z.string().trim().max(300).optional().nullable(),
  referral_source: z.string().trim().max(200).optional().nullable(),
  // Spam honeypot field — must stay empty
  website_url: z.string().max(0, "Spam check failed.").optional().default(""),
});

export const siteVisitInputSchema = z.object({
  property_id: z.string().trim().optional().nullable(),
  property_code: z.string().trim().optional().nullable(),
  property_title: z.string().trim().optional().nullable(),
  customer_name: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(120)
    .transform(sanitizeText),
  contact_number: z
    .string()
    .trim()
    .regex(indianPhoneRegex, "Enter a valid 10-digit Indian mobile number.")
    .transform((v) => v.replace(/\s+/g, "")),
  preferred_date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid preferred visit date."),
  preferred_time: z.string().trim().min(2, "Select a preferred time slot.").max(60).transform(sanitizeText),
  visitors_count: z.coerce.number().int().min(1).max(20).default(1),
  additional_requirements: z.string().trim().max(800).optional().default("").transform(sanitizeText),
  consent_accepted: z.boolean().refine((v) => v === true, {
    message: "Please accept contact consent to request a site visit.",
  }),
  utm_source: z.string().trim().max(100).optional().nullable(),
  utm_medium: z.string().trim().max(100).optional().nullable(),
  utm_campaign: z.string().trim().max(120).optional().nullable(),
  landing_page: z.string().trim().max(300).optional().nullable(),
  website_url: z.string().max(0).optional().default(""),
});

export const ownerSubmissionSchema = z.object({
  full_name: z.string().trim().min(2, "Full name is required.").max(120).transform(sanitizeText),
  phone: z.string().trim().regex(indianPhoneRegex, "Enter a valid 10-digit Indian mobile number."),
  property_type: z.enum([
    "Apartments",
    "Independent Houses",
    "Villas",
    "Open Plots",
    "Commercial Properties",
    "Residential Projects",
    "Resale Properties",
    "Rental Properties",
  ]),
  listing_intent: z.enum(["buy", "rent"]),
  property_location: z.string().trim().min(2, "Location is required.").max(180).transform(sanitizeText),
  expected_price: z.string().trim().min(2, "Enter expected price or write Negotiable.").max(80).transform(sanitizeText),
  plot_area_sqyd: z.coerce.number().nonnegative().nullable().optional(),
  built_up_area_sqft: z.coerce.number().nonnegative().nullable().optional(),
  bedrooms: z.coerce.number().int().min(0).max(20).nullable().optional(),
  facing: z.string().trim().max(40).nullable().optional(),
  description: z.string().trim().min(10, "Please describe key property highlights.").max(2000).transform(sanitizeText),
  additional_info: z.string().trim().max(1000).optional().default("").transform(sanitizeText),
  image_urls: z.array(z.string().trim().max(500)).max(8).optional().default([]),
  consent_accepted: z.boolean().refine((v) => v === true, {
    message: "Please confirm consent for review and contact.",
  }),
  website_url: z.string().max(0).optional().default(""),
});

export const propertyUpsertSchema = z.object({
  title_en: z.string().trim().min(4).max(180).transform(sanitizeText),
  title_te: z.string().trim().max(240).optional().default("").transform(sanitizeText),
  description_en: z.string().trim().min(10).max(5000).transform(sanitizeText),
  description_te: z.string().trim().max(5000).optional().default("").transform(sanitizeText),
  category: z.enum([
    "Apartments",
    "Independent Houses",
    "Villas",
    "Open Plots",
    "Commercial Properties",
    "Residential Projects",
    "Resale Properties",
    "Rental Properties",
  ]),
  listing_intent: z.enum(["buy", "rent", "new_project", "plot"]),
  transaction_type: z.enum(["new", "resale", "rental"]).default("new"),
  status: z.enum([
    "draft",
    "published",
    "available",
    "under_negotiation",
    "reserved",
    "sold",
    "rented",
    "archived",
  ]),
  featured: z.boolean().default(false),
  is_demo_sample: z.boolean().default(false),
  is_verified_listing: z.boolean().default(false),

  city: z.string().trim().min(2).max(80).default("Visakhapatnam"),
  locality: z.string().trim().min(2).max(100),
  locality_slug: z.string().trim().min(2).max(100),
  address_summary: z.string().trim().min(3).max(240).transform(sanitizeText),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  hide_exact_coordinates: z.boolean().default(true),

  is_price_on_request: z.boolean().default(false),
  price_inr: z.coerce.number().nonnegative().nullable().optional(),
  price_negotiable: z.boolean().nullable().optional().default(null),
  show_negotiability: z.boolean().default(false),
  price_unit: z.enum(["total", "per_month", "per_sq_yd"]).default("total"),

  bedrooms: z.coerce.number().int().min(0).max(20).nullable().optional(),
  bathrooms: z.coerce.number().int().min(0).max(20).nullable().optional(),
  built_up_area_sqft: z.coerce.number().nonnegative().nullable().optional(),
  carpet_area_sqft: z.coerce.number().nonnegative().nullable().optional(),
  plot_area_sqyd: z.coerce.number().nonnegative().nullable().optional(),
  facing: z
    .enum(["East", "West", "North", "South", "North-East", "North-West", "South-East", "South-West"])
    .nullable()
    .optional(),
  floor_number: z.coerce.number().int().min(0).max(100).nullable().optional(),
  total_floors: z.coerce.number().int().min(1).max(100).nullable().optional(),
  parking_spaces: z.coerce.number().int().min(0).max(20).default(1),
  has_lift: z.boolean().default(false),
  balconies: z.coerce.number().int().min(0).max(20).default(1),
  furnishing: z.enum(["unfurnished", "semi_furnished", "fully_furnished", "not_applicable"]).default("unfurnished"),
  construction_status: z.enum(["ready_to_move", "under_construction", "new_launch", "land_parcel"]).default("ready_to_move"),
  construction_year: z.coerce.number().int().min(1960).max(2035).nullable().optional(),
  availability_label_en: z.string().trim().min(2).max(100).default("Available"),
  availability_label_te: z.string().trim().max(120).optional().default("అందుబాటులో ఉంది"),

  loan_assistance_available: z.boolean().default(true),
  approval_info: z.string().trim().max(180).nullable().optional(),
  virtual_tour_url: z.string().trim().max(300).nullable().optional(),
  project_id: z.string().trim().nullable().optional(),

  owner_name: z.string().trim().max(120).nullable().optional(),
  owner_phone: z.string().trim().max(30).nullable().optional(),
  owner_email: z.string().trim().max(120).nullable().optional(),
  internal_notes: z.string().trim().max(2000).nullable().optional(),

  amenities: z.array(z.string().trim().max(80)).default([]),
  nearby_highlights: z.array(z.string().trim().max(160)).default([]),
  image_urls: z.array(z.string().trim().max(500)).default([]),
  floor_plan_url: z.string().trim().max(500).nullable().optional(),
});

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const MAX_IMAGE_UPLOAD_BYTES =
  (Number(process.env.MAX_UPLOAD_FILE_SIZE_MB) || 5) * 1024 * 1024;
