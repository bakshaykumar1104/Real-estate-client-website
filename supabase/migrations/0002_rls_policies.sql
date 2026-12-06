-- ============================================================================
-- AK Groups & Finance — Supabase Row Level Security (RLS) Policies
-- Protects private asking prices, owner contacts, leads, and admin operations
-- ============================================================================

ALTER TABLE roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_private_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_amenities ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE follow_up_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE owner_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_searches ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper function: current user's role_id
CREATE OR REPLACE FUNCTION current_user_role()
RETURNS TEXT AS $$
  SELECT role_id FROM profiles WHERE auth_user_id = auth.uid() AND active = TRUE LIMIT 1;
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION is_staff_user()
RETURNS BOOLEAN AS $$
  SELECT COALESCE(current_user_role() IN ('super_admin', 'admin', 'sales_executive', 'content_manager'), FALSE);
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION is_admin_user()
RETURNS BOOLEAN AS $$
  SELECT COALESCE(current_user_role() IN ('super_admin', 'admin'), FALSE);
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- Public Read Policies (Published Catalog Only)
CREATE POLICY "Public read locations" ON locations FOR SELECT USING (TRUE);
CREATE POLICY "Public read projects" ON projects FOR SELECT USING (TRUE);
CREATE POLICY "Public read settings" ON website_settings FOR SELECT USING (TRUE);
CREATE POLICY "Public read published blog posts" ON blog_posts FOR SELECT USING (published = TRUE OR is_staff_user());

CREATE POLICY "Public read published properties" ON properties
  FOR SELECT USING (
    status IN ('published', 'available', 'under_negotiation', 'reserved', 'sold', 'rented')
    OR is_staff_user()
  );

CREATE POLICY "Public read property media for published" ON property_media
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM properties p
      WHERE p.id = property_media.property_id
      AND (p.status IN ('published', 'available', 'under_negotiation', 'reserved', 'sold', 'rented') OR is_staff_user())
    )
  );

CREATE POLICY "Public read property amenities" ON property_amenities
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM properties p
      WHERE p.id = property_amenities.property_id
      AND (p.status IN ('published', 'available', 'under_negotiation', 'reserved', 'sold', 'rented') OR is_staff_user())
    )
  );

-- Private documents never readable publicly
CREATE POLICY "Read public property documents only" ON property_documents
  FOR SELECT USING (is_private = FALSE OR is_staff_user());

-- Private property details (owner phone/email, internal notes, private price) ONLY for staff
CREATE POLICY "Staff only property private details" ON property_private_details
  FOR ALL USING (is_staff_user()) WITH CHECK (is_staff_user());

-- Staff CRUD on Properties, Locations, Projects, Blog
CREATE POLICY "Staff manage properties" ON properties
  FOR ALL USING (current_user_role() IN ('super_admin', 'admin', 'content_manager'))
  WITH CHECK (current_user_role() IN ('super_admin', 'admin', 'content_manager'));

CREATE POLICY "Staff manage media" ON property_media
  FOR ALL USING (current_user_role() IN ('super_admin', 'admin', 'content_manager'))
  WITH CHECK (current_user_role() IN ('super_admin', 'admin', 'content_manager'));

CREATE POLICY "Staff manage amenities" ON property_amenities
  FOR ALL USING (current_user_role() IN ('super_admin', 'admin', 'content_manager'))
  WITH CHECK (current_user_role() IN ('super_admin', 'admin', 'content_manager'));

CREATE POLICY "Staff manage documents" ON property_documents
  FOR ALL USING (current_user_role() IN ('super_admin', 'admin', 'content_manager'))
  WITH CHECK (current_user_role() IN ('super_admin', 'admin', 'content_manager'));

CREATE POLICY "Admin manage website settings" ON website_settings
  FOR ALL USING (is_admin_user()) WITH CHECK (is_admin_user());

-- Leads, Activities, Site Visits, Owner Submissions
CREATE POLICY "Staff read and update leads" ON leads
  FOR SELECT USING (
    is_admin_user()
    OR (current_user_role() = 'sales_executive')
    OR (customer_user_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid()))
  );

CREATE POLICY "Public insert leads" ON leads
  FOR INSERT WITH CHECK (consent_accepted = TRUE);

CREATE POLICY "Staff update leads" ON leads
  FOR UPDATE USING (current_user_role() IN ('super_admin', 'admin', 'sales_executive'))
  WITH CHECK (current_user_role() IN ('super_admin', 'admin', 'sales_executive'));

CREATE POLICY "Staff manage lead activities" ON lead_activities
  FOR ALL USING (current_user_role() IN ('super_admin', 'admin', 'sales_executive'))
  WITH CHECK (current_user_role() IN ('super_admin', 'admin', 'sales_executive'));

CREATE POLICY "Staff manage tasks" ON follow_up_tasks
  FOR ALL USING (current_user_role() IN ('super_admin', 'admin', 'sales_executive'))
  WITH CHECK (current_user_role() IN ('super_admin', 'admin', 'sales_executive'));

CREATE POLICY "Public insert site visits" ON site_visits
  FOR INSERT WITH CHECK (status = 'pending');

CREATE POLICY "Staff or owner read site visits" ON site_visits
  FOR SELECT USING (
    current_user_role() IN ('super_admin', 'admin', 'sales_executive')
    OR (customer_user_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid()))
  );

CREATE POLICY "Staff update site visits" ON site_visits
  FOR UPDATE USING (current_user_role() IN ('super_admin', 'admin', 'sales_executive'))
  WITH CHECK (current_user_role() IN ('super_admin', 'admin', 'sales_executive'));

CREATE POLICY "Public insert owner submissions" ON owner_submissions
  FOR INSERT WITH CHECK (status = 'pending_review');

CREATE POLICY "Staff manage owner submissions" ON owner_submissions
  FOR SELECT USING (is_staff_user());

CREATE POLICY "Admin update owner submissions" ON owner_submissions
  FOR UPDATE USING (is_admin_user()) WITH CHECK (is_admin_user());

-- Customer Favorites & Saved Searches
CREATE POLICY "Customers manage own favorites" ON favorites
  FOR ALL USING (user_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid()))
  WITH CHECK (user_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid()));

CREATE POLICY "Customers manage own saved searches" ON saved_searches
  FOR ALL USING (user_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid()))
  WITH CHECK (user_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid()));

-- Audit logs strictly read-only for admins
CREATE POLICY "Admins read audit logs" ON audit_logs
  FOR SELECT USING (is_admin_user());

-- Sanitized Public View enforcing Price-on-Request & Approximate Coordinates at DB layer too
CREATE OR REPLACE VIEW public_properties_view AS
SELECT
  id,
  property_code,
  slug,
  title_en,
  title_te,
  description_en,
  description_te,
  category,
  listing_intent,
  transaction_type,
  status,
  featured,
  is_demo_sample,
  is_verified_listing,
  city,
  locality,
  locality_slug,
  address_summary,
  CASE WHEN hide_exact_coordinates THEN ROUND(latitude::numeric, 2)::double precision ELSE latitude END AS latitude,
  CASE WHEN hide_exact_coordinates THEN ROUND(longitude::numeric, 2)::double precision ELSE longitude END AS longitude,
  hide_exact_coordinates AS coordinates_approximate,
  is_price_on_request,
  CASE WHEN is_price_on_request THEN NULL ELSE price_inr END AS price_inr,
  CASE WHEN show_negotiability THEN price_negotiable ELSE NULL END AS price_negotiable,
  price_unit,
  bedrooms,
  bathrooms,
  built_up_area_sqft,
  carpet_area_sqft,
  plot_area_sqyd,
  facing,
  floor_number,
  total_floors,
  parking_spaces,
  has_lift,
  balconies,
  furnishing,
  construction_status,
  construction_year,
  availability_label_en,
  availability_label_te,
  loan_assistance_available,
  approval_info,
  virtual_tour_url,
  project_id,
  specifications,
  nearby_highlights,
  views_count,
  created_at,
  updated_at
FROM properties
WHERE status IN ('published', 'available', 'under_negotiation', 'reserved', 'sold', 'rented');
