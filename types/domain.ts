export type Language = "en" | "te";

export type PropertyCategory =
  | "Apartments"
  | "Independent Houses"
  | "Villas"
  | "Open Plots"
  | "Commercial Properties"
  | "Residential Projects"
  | "Resale Properties"
  | "Rental Properties";

export type ListingIntent = "buy" | "rent" | "new_project" | "plot";

export type PropertyStatus =
  | "draft"
  | "published"
  | "available"
  | "under_negotiation"
  | "reserved"
  | "sold"
  | "rented"
  | "archived";

export type FurnishingStatus = "unfurnished" | "semi_furnished" | "fully_furnished" | "not_applicable";
export type ConstructionStatus = "ready_to_move" | "under_construction" | "new_launch" | "land_parcel";
export type TransactionType = "new" | "resale" | "rental";

export type StaffRole = "super_admin" | "admin" | "sales_executive" | "content_manager";
export type UserRole = StaffRole | "customer";

export type LeadStage =
  | "new"
  | "contacted"
  | "qualified"
  | "site_visit_scheduled"
  | "site_visit_completed"
  | "negotiation"
  | "converted"
  | "lost";

export type SiteVisitStatus = "pending" | "confirmed" | "rescheduled" | "completed" | "cancelled";

export type OwnerSubmissionStatus = "pending_review" | "approved" | "rejected" | "converted_to_draft";

export interface PropertyMediaItem {
  id: string;
  property_id: string;
  url: string;
  type: "image" | "video" | "floor_plan";
  caption: string;
  is_illustrative: boolean;
  sort_order: number;
  created_at: string;
}

export interface PropertyDocumentItem {
  id: string;
  property_id: string;
  title: string;
  url: string;
  is_private: boolean;
  created_at: string;
}

export interface PropertyRecord {
  id: string;
  property_code: string;
  slug: string;
  title_en: string;
  title_te: string;
  description_en: string;
  description_te: string;
  category: PropertyCategory;
  listing_intent: ListingIntent;
  transaction_type: TransactionType;
  status: PropertyStatus;
  featured: boolean;
  is_demo_sample: boolean;
  is_verified_listing: boolean;

  city: string;
  locality: string;
  locality_slug: string;
  address_summary: string;
  latitude: number;
  longitude: number;
  hide_exact_coordinates: boolean;

  // Pricing & Privacy
  is_price_on_request: boolean;
  price_inr: number | null;
  price_negotiable: boolean | null;
  show_negotiability: boolean;
  price_unit: "total" | "per_month" | "per_sq_yd";

  // Dimensions & Specs
  bedrooms: number | null;
  bathrooms: number | null;
  built_up_area_sqft: number | null;
  carpet_area_sqft: number | null;
  plot_area_sqyd: number | null;
  facing: "East" | "West" | "North" | "South" | "North-East" | "North-West" | "South-East" | "South-West" | null;
  floor_number: number | null;
  total_floors: number | null;
  parking_spaces: number;
  has_lift: boolean;
  balconies: number;
  furnishing: FurnishingStatus;
  construction_status: ConstructionStatus;
  construction_year: number | null;
  availability_label_en: string;
  availability_label_te: string;

  // Approvals & Finance
  loan_assistance_available: boolean;
  approval_info: string | null;
  virtual_tour_url: string | null;
  project_id: string | null;

  // Private Staff-Only Fields (NEVER exposed to public DTOs)
  owner_name: string | null;
  owner_phone: string | null;
  owner_email: string | null;
  internal_notes: string | null;

  amenities: string[];
  specifications: Record<string, string>;
  nearby_highlights: string[];
  media: PropertyMediaItem[];
  documents: PropertyDocumentItem[];

  views_count: number;
  created_at: string;
  updated_at: string;
}

/**
 * Strictly sanitized projection returned to public visitors, SSR HTML, JSON-LD, and public APIs.
 * Private asking prices, owner contacts, internal notes, private docs, and hidden exact coords are omitted.
 */
export interface PublicPropertyDTO {
  id: string;
  property_code: string;
  slug: string;
  title_en: string;
  title_te: string;
  description_en: string;
  description_te: string;
  category: PropertyCategory;
  listing_intent: ListingIntent;
  transaction_type: TransactionType;
  status: PropertyStatus;
  featured: boolean;
  is_demo_sample: boolean;
  is_verified_listing: boolean;

  city: string;
  locality: string;
  locality_slug: string;
  address_summary: string;
  latitude: number;
  longitude: number;
  coordinates_approximate: boolean;

  is_price_on_request: boolean;
  price_inr: number | null;
  price_per_sqft: number | null;
  price_negotiable: boolean | null;
  price_unit: "total" | "per_month" | "per_sq_yd";

  bedrooms: number | null;
  bathrooms: number | null;
  built_up_area_sqft: number | null;
  carpet_area_sqft: number | null;
  plot_area_sqyd: number | null;
  facing: PropertyRecord["facing"];
  floor_number: number | null;
  total_floors: number | null;
  parking_spaces: number;
  has_lift: boolean;
  balconies: number;
  furnishing: FurnishingStatus;
  construction_status: ConstructionStatus;
  construction_year: number | null;
  availability_label_en: string;
  availability_label_te: string;

  loan_assistance_available: boolean;
  approval_info: string | null;
  virtual_tour_url: string | null;
  project_id: string | null;

  amenities: string[];
  specifications: Record<string, string>;
  nearby_highlights: string[];
  media: PropertyMediaItem[];
  documents: PropertyDocumentItem[];

  views_count: number;
  created_at: string;
  updated_at: string;
}

export interface LocationProfile {
  id: string;
  slug: string;
  name_en: string;
  name_te: string;
  tagline_en: string;
  tagline_te: string;
  description_en: string;
  description_te: string;
  image_url: string;
  latitude: number;
  longitude: number;
  highlights: {
    schools: string[];
    hospitals: string[];
    connectivity: string[];
    transport: string[];
    employment: string[];
    essentials: string[];
  };
  seo_title: string;
  seo_description: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectRecord {
  id: string;
  slug: string;
  name_en: string;
  name_te: string;
  locality: string;
  locality_slug: string;
  developer_label: string;
  status: "upcoming" | "ongoing" | "ready_to_move" | "completed";
  summary_en: string;
  summary_te: string;
  configuration_summary: string;
  approval_info: string | null;
  hero_image: string;
  featured: boolean;
  is_demo_sample: boolean;
  created_at: string;
  updated_at: string;
}

export interface LeadRecord {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  preferred_contact_method: "phone" | "whatsapp" | "email";
  preferred_language: Language;
  property_id: string | null;
  property_code: string | null;
  property_title: string | null;
  budget_range: string | null;
  preferred_location: string | null;
  message: string;
  form_type:
    | "general_enquiry"
    | "property_enquiry"
    | "site_visit"
    | "callback"
    | "home_loan"
    | "sell_property"
    | "marketing_assistance";
  stage: LeadStage;
  assigned_to_user_id: string | null;
  assigned_to_name: string | null;
  follow_up_date: string | null;
  internal_notes: string;
  consent_accepted: boolean;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  landing_page: string | null;
  referral_source: string | null;
  customer_user_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface LeadActivityRecord {
  id: string;
  lead_id: string;
  actor_id: string | null;
  actor_name: string;
  action_type: "created" | "stage_changed" | "assigned" | "note_added" | "follow_up_scheduled" | "visit_updated";
  note: string;
  created_at: string;
}

export interface FollowUpTaskRecord {
  id: string;
  lead_id: string | null;
  title: string;
  due_date: string;
  priority: "low" | "medium" | "high";
  status: "pending" | "in_progress" | "completed";
  assigned_to_user_id: string | null;
  assigned_to_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface SiteVisitRecord {
  id: string;
  property_id: string | null;
  property_code: string | null;
  property_title: string | null;
  lead_id: string | null;
  customer_user_id: string | null;
  customer_name: string;
  contact_number: string;
  preferred_date: string;
  preferred_time: string;
  visitors_count: number;
  additional_requirements: string;
  status: SiteVisitStatus;
  assigned_staff_id: string | null;
  assigned_staff_name: string | null;
  internal_notes: string;
  created_at: string;
  updated_at: string;
}

export interface OwnerSubmissionRecord {
  id: string;
  full_name: string;
  phone: string;
  property_type: PropertyCategory;
  listing_intent: "buy" | "rent";
  property_location: string;
  expected_price: string;
  plot_area_sqyd: number | null;
  built_up_area_sqft: number | null;
  bedrooms: number | null;
  facing: string | null;
  description: string;
  additional_info: string;
  image_urls: string[];
  status: OwnerSubmissionStatus;
  moderator_notes: string;
  converted_property_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface BlogPostRecord {
  id: string;
  slug: string;
  title_en: string;
  title_te: string;
  category: "Buying Guide" | "Documentation" | "Home Loans" | "Location Guide" | "Maintenance" | "Terminology";
  excerpt_en: string;
  excerpt_te: string;
  content_en: string;
  content_te: string;
  cover_image: string;
  published: boolean;
  reading_time_minutes: number;
  seo_title: string;
  seo_description: string;
  created_at: string;
  updated_at: string;
}

export interface WebsiteSettingsRecord {
  id: string;
  brand_name: string;
  brand_full_name: string;
  brand_tagline: string;
  brand_short_description: string;
  contact_phone: string;
  whatsapp_number: string;
  contact_email: string;
  office_address: string;
  instagram_url: string;
  facebook_url: string;
  youtube_url: string;
  rera_registration: string | null;
  hero_headline: string;
  hero_accent_text: string;
  hero_description: string;
  primary_cta: string;
  secondary_cta: string;
  meta_pixel_id: string | null;
  ga_measurement_id: string | null;
  enable_demo_banner: boolean;
  updated_at: string;
}

export interface AnalyticsEventRecord {
  id: string;
  event_name: "property_view" | "enquiry_submitted" | "whatsapp_click" | "site_visit_requested" | "search_performed";
  property_id: string | null;
  path: string;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  metadata: Record<string, string | number | boolean>;
  created_at: string;
}

export interface AuditLogRecord {
  id: string;
  actor_id: string | null;
  actor_email: string;
  actor_role: UserRole;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: string;
  created_at: string;
}

export interface UserAccountRecord {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  role: UserRole;
  password_hash: string;
  active: boolean;
  preferred_language: Language;
  created_at: string;
  updated_at: string;
}

export interface SessionUser {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  preferred_language: Language;
}

export interface CustomerSavedState {
  user_id: string;
  favorite_property_ids: string[];
  saved_searches: Array<{
    id: string;
    label: string;
    query_string: string;
    created_at: string;
  }>;
  notifications_enabled: boolean;
  updated_at: string;
}
