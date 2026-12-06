-- ============================================================================
-- AK Groups & Finance — Initial PostgreSQL / Supabase Migration
-- Covers 21 normalized tables for public discovery, CRM, visits & governance
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Shared updated_at trigger
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. Roles & Permissions
CREATE TABLE IF NOT EXISTS roles (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS permissions (
  id TEXT PRIMARY KEY,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id TEXT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_id TEXT NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

-- 2. Users & Profiles (linked to auth.users when Supabase Auth is active)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  phone TEXT,
  role_id TEXT NOT NULL REFERENCES roles(id) DEFAULT 'customer',
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'te')),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Locations
CREATE TABLE IF NOT EXISTS locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name_en TEXT NOT NULL,
  name_te TEXT NOT NULL,
  tagline_en TEXT NOT NULL,
  tagline_te TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_te TEXT NOT NULL,
  image_url TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  highlights JSONB NOT NULL DEFAULT '{}'::jsonb,
  seo_title TEXT NOT NULL,
  seo_description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Projects
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name_en TEXT NOT NULL,
  name_te TEXT NOT NULL,
  locality TEXT NOT NULL,
  locality_slug TEXT NOT NULL,
  developer_label TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('upcoming', 'ongoing', 'ready_to_move', 'completed')),
  summary_en TEXT NOT NULL,
  summary_te TEXT NOT NULL,
  configuration_summary TEXT NOT NULL,
  approval_info TEXT,
  hero_image TEXT NOT NULL,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo_sample BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Properties (Core public + staff metadata; private fields separated via RLS/views)
CREATE TABLE IF NOT EXISTS properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_code TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  title_en TEXT NOT NULL,
  title_te TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_te TEXT NOT NULL,
  category TEXT NOT NULL,
  listing_intent TEXT NOT NULL CHECK (listing_intent IN ('buy', 'rent', 'new_project', 'plot')),
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('new', 'resale', 'rental')),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'available', 'under_negotiation', 'reserved', 'sold', 'rented', 'archived')),
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo_sample BOOLEAN NOT NULL DEFAULT TRUE,
  is_verified_listing BOOLEAN NOT NULL DEFAULT FALSE,

  city TEXT NOT NULL DEFAULT 'Visakhapatnam',
  locality TEXT NOT NULL,
  locality_slug TEXT NOT NULL,
  address_summary TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  hide_exact_coordinates BOOLEAN NOT NULL DEFAULT TRUE,

  is_price_on_request BOOLEAN NOT NULL DEFAULT FALSE,
  price_inr BIGINT,
  price_negotiable BOOLEAN,
  show_negotiability BOOLEAN NOT NULL DEFAULT FALSE,
  price_unit TEXT NOT NULL DEFAULT 'total' CHECK (price_unit IN ('total', 'per_month', 'per_sq_yd')),

  bedrooms INTEGER,
  bathrooms INTEGER,
  built_up_area_sqft INTEGER,
  carpet_area_sqft INTEGER,
  plot_area_sqyd INTEGER,
  facing TEXT,
  floor_number INTEGER,
  total_floors INTEGER,
  parking_spaces INTEGER NOT NULL DEFAULT 0,
  has_lift BOOLEAN NOT NULL DEFAULT FALSE,
  balconies INTEGER NOT NULL DEFAULT 0,
  furnishing TEXT NOT NULL DEFAULT 'unfurnished' CHECK (furnishing IN ('unfurnished', 'semi_furnished', 'fully_furnished', 'not_applicable')),
  construction_status TEXT NOT NULL DEFAULT 'ready_to_move' CHECK (construction_status IN ('ready_to_move', 'under_construction', 'new_launch', 'land_parcel')),
  construction_year INTEGER,
  availability_label_en TEXT NOT NULL,
  availability_label_te TEXT NOT NULL,

  loan_assistance_available BOOLEAN NOT NULL DEFAULT TRUE,
  approval_info TEXT,
  virtual_tour_url TEXT,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,

  specifications JSONB NOT NULL DEFAULT '{}'::jsonb,
  nearby_highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  views_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT price_required_unless_por CHECK (is_price_on_request = TRUE OR price_inr IS NOT NULL)
);

-- 6. Property Private Details (Owner contact, private asking price backup, internal notes)
CREATE TABLE IF NOT EXISTS property_private_details (
  property_id UUID PRIMARY KEY REFERENCES properties(id) ON DELETE CASCADE,
  private_asking_price_inr BIGINT,
  owner_name TEXT,
  owner_phone TEXT,
  owner_email TEXT,
  internal_notes TEXT,
  exact_latitude DOUBLE PRECISION,
  exact_longitude DOUBLE PRECISION,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Property Media
CREATE TABLE IF NOT EXISTS property_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('image', 'video', 'floor_plan')),
  caption TEXT NOT NULL DEFAULT '',
  is_illustrative BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Property Amenities
CREATE TABLE IF NOT EXISTS property_amenities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  amenity_name TEXT NOT NULL,
  UNIQUE (property_id, amenity_name)
);

-- 9. Property Documents
CREATE TABLE IF NOT EXISTS property_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  is_private BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Leads (CRM)
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  preferred_contact_method TEXT NOT NULL DEFAULT 'phone' CHECK (preferred_contact_method IN ('phone', 'whatsapp', 'email')),
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'te')),
  property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
  property_code TEXT,
  property_title TEXT,
  budget_range TEXT,
  preferred_location TEXT,
  message TEXT NOT NULL DEFAULT '',
  form_type TEXT NOT NULL,
  stage TEXT NOT NULL DEFAULT 'new' CHECK (stage IN ('new', 'contacted', 'qualified', 'site_visit_scheduled', 'site_visit_completed', 'negotiation', 'converted', 'lost')),
  assigned_to_user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  customer_user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  follow_up_date TIMESTAMPTZ,
  internal_notes TEXT NOT NULL DEFAULT '',
  consent_accepted BOOLEAN NOT NULL DEFAULT FALSE,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  landing_page TEXT,
  referral_source TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Lead Activities
CREATE TABLE IF NOT EXISTS lead_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  actor_name TEXT NOT NULL,
  action_type TEXT NOT NULL,
  note TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Follow-Up Tasks
CREATE TABLE IF NOT EXISTS follow_up_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  due_date TIMESTAMPTZ NOT NULL,
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
  assigned_to_user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. Site Visits
CREATE TABLE IF NOT EXISTS site_visits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
  property_code TEXT,
  property_title TEXT,
  lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
  customer_user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  contact_number TEXT NOT NULL,
  preferred_date DATE NOT NULL,
  preferred_time TEXT NOT NULL,
  visitors_count INTEGER NOT NULL DEFAULT 1 CHECK (visitors_count BETWEEN 1 AND 20),
  additional_requirements TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'rescheduled', 'completed', 'cancelled')),
  assigned_staff_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  internal_notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. Owner Submissions (Moderation Queue)
CREATE TABLE IF NOT EXISTS owner_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  property_type TEXT NOT NULL,
  listing_intent TEXT NOT NULL CHECK (listing_intent IN ('buy', 'rent')),
  property_location TEXT NOT NULL,
  expected_price TEXT NOT NULL,
  plot_area_sqyd INTEGER,
  built_up_area_sqft INTEGER,
  bedrooms INTEGER,
  facing TEXT,
  description TEXT NOT NULL,
  additional_info TEXT NOT NULL DEFAULT '',
  image_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending_review' CHECK (status IN ('pending_review', 'approved', 'rejected', 'converted_to_draft')),
  moderator_notes TEXT NOT NULL DEFAULT '',
  converted_property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. Favorites & Saved Searches
CREATE TABLE IF NOT EXISTS favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, property_id)
);

CREATE TABLE IF NOT EXISTS saved_searches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  query_string TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. Blog Posts
CREATE TABLE IF NOT EXISTS blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title_en TEXT NOT NULL,
  title_te TEXT NOT NULL,
  category TEXT NOT NULL,
  excerpt_en TEXT NOT NULL,
  excerpt_te TEXT NOT NULL,
  content_en TEXT NOT NULL,
  content_te TEXT NOT NULL,
  cover_image TEXT NOT NULL,
  published BOOLEAN NOT NULL DEFAULT FALSE,
  reading_time_minutes INTEGER NOT NULL DEFAULT 4,
  seo_title TEXT NOT NULL,
  seo_description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 17. Website Settings
CREATE TABLE IF NOT EXISTS website_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  brand_name TEXT NOT NULL,
  brand_full_name TEXT NOT NULL,
  brand_tagline TEXT NOT NULL,
  brand_short_description TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  whatsapp_number TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  office_address TEXT NOT NULL,
  instagram_url TEXT NOT NULL,
  facebook_url TEXT NOT NULL,
  youtube_url TEXT NOT NULL,
  rera_registration TEXT,
  hero_headline TEXT NOT NULL,
  hero_accent_text TEXT NOT NULL,
  hero_description TEXT NOT NULL,
  primary_cta TEXT NOT NULL,
  secondary_cta TEXT NOT NULL,
  meta_pixel_id TEXT,
  ga_measurement_id TEXT,
  enable_demo_banner BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 18. Analytics Events
CREATE TABLE IF NOT EXISTS analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_name TEXT NOT NULL,
  property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
  path TEXT NOT NULL,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 19. Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  actor_email TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast queries & pagination
CREATE INDEX IF NOT EXISTS idx_properties_status_intent ON properties(status, listing_intent);
CREATE INDEX IF NOT EXISTS idx_properties_locality_slug ON properties(locality_slug);
CREATE INDEX IF NOT EXISTS idx_properties_category ON properties(category);
CREATE INDEX IF NOT EXISTS idx_properties_price ON properties(price_inr) WHERE is_price_on_request = FALSE;
CREATE INDEX IF NOT EXISTS idx_leads_stage ON leads(stage);
CREATE INDEX IF NOT EXISTS idx_leads_assigned ON leads(assigned_to_user_id);
CREATE INDEX IF NOT EXISTS idx_site_visits_date ON site_visits(preferred_date, status);
CREATE INDEX IF NOT EXISTS idx_owner_submissions_status ON owner_submissions(status);
CREATE INDEX IF NOT EXISTS idx_analytics_created ON analytics_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at DESC);

-- Attach updated_at triggers
DO $$
DECLARE tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'roles', 'profiles', 'locations', 'projects', 'properties',
    'property_private_details', 'leads', 'follow_up_tasks',
    'site_visits', 'owner_submissions', 'blog_posts', 'website_settings'
  ] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON %I;', tbl, tbl);
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at();', tbl, tbl);
  END LOOP;
END $$;
