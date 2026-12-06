-- ============================================================================
-- AK Groups & Finance — Supabase Demonstration Seed Data
-- Clearly labeled demonstration listings for testing categories & workflows.
-- ============================================================================

INSERT INTO roles (id, label, description) VALUES
  ('super_admin', 'Super Administrator', 'Full platform, team, settings, and audit log control'),
  ('admin', 'Administrator', 'Manage properties, leads, site visits, owner submissions, and settings'),
  ('sales_executive', 'Sales Executive', 'Manage assigned leads, follow-ups, and site visit confirmations'),
  ('content_manager', 'Content Manager', 'Create and update property drafts, blogs, and media assets'),
  ('customer', 'Registered Customer', 'Manage synchronized favorites, saved searches, and enquiry history')
ON CONFLICT (id) DO NOTHING;

INSERT INTO website_settings (
  id, brand_name, brand_full_name, brand_tagline, brand_short_description,
  contact_phone, whatsapp_number, contact_email, office_address,
  instagram_url, facebook_url, youtube_url, rera_registration,
  hero_headline, hero_accent_text, hero_description, primary_cta, secondary_cta, enable_demo_banner
) VALUES (
  'default',
  'AK Groups',
  'AK Groups & Finance',
  'Beyond Properties. Building Possibilities.',
  'Discover spaces that elevate the way you live.',
  '+91-9182253245',
  '+91-9182253245',
  'digilive4life@gmail.com',
  'Sri Nagar, Gajuwaka, Visakhapatnam',
  'coming soon!',
  'coming soon!',
  'coming soon!',
  NULL,
  'Find More Than a Home.',
  'Find Your Future.',
  'Explore thoughtfully selected homes, exceptional spaces and opportunities across Visakhapatnam.',
  'Explore Properties',
  'Schedule a Site Visit',
  TRUE
)
ON CONFLICT (id) DO UPDATE SET brand_name = EXCLUDED.brand_name;

INSERT INTO locations (slug, name_en, name_te, tagline_en, tagline_te, description_en, description_te, image_url, latitude, longitude, seo_title, seo_description) VALUES
  ('gajuwaka', 'Gajuwaka', 'గాజువాక', 'Established Industrial & Residential Hub', 'ప్రధాన నివాస మరియు వాణిజ్య కేంద్రం', 'Established civic infrastructure and steady housing demand.', 'గాజువాక మెరుగైన మౌలిక సదుపాయాలతో కుటుంబాలకు అనువైన ప్రాంతం.', '/images/apartment-exterior.webp', 17.6868, 83.2185, 'Properties in Gajuwaka | AK Groups', 'Explore apartments and houses in Gajuwaka.'),
  ('sheela-nagar', 'Sheela Nagar', 'శీలా నగర్', 'Fast-Growing Airport & Highway Corridor', 'విమానాశ్రయం & హైవే కారిడార్', 'Positioned along NH-16 near the airport belt.', 'విమానాశ్రయం మరియు NH-16 హైవే సమీపంలో శీలా నగర్.', '/images/corridor-aerial.webp', 17.7176, 83.1996, 'Properties in Sheela Nagar | AK Groups', 'Explore flats in Sheela Nagar.'),
  ('lankelapalem', 'Lankelapalem', 'లంకెలపాలెం', 'Emerging Plotted & Pharma City Gateway', 'ప్లాట్లు మరియు కొత్త నివాసాలకు కీలక ప్రాంతం', 'Southern Visakhapatnam residential and plotted gateway.', 'లంకెలపాలెం స్వతంత్ర గృహాలు, ప్లాట్లకు కీలక ప్రాంతం.', '/images/open-plots-aerial.webp', 17.6544, 83.1281, 'Plots in Lankelapalem | AK Groups', 'Explore open plots in Lankelapalem.'),
  ('anakapalli', 'Anakapalli', 'అనకాపల్లి', 'Heritage Town & Long-Term Land Growth Zone', 'విస్తరిస్తున్న నివాస కేంద్రం', 'District headquarters with rail and highway links.', 'అనకాపల్లి కుటుంబ గృహాలు మరియు ప్లాట్లకు అనుకూల ప్రాంతం.', '/images/independent-villa.webp', 17.6913, 83.0039, 'Properties in Anakapalli | AK Groups', 'Explore houses and plots in Anakapalli.'),
  ('madhurawada', 'Madhurawada', 'మధురవాడ', 'Coastal Hillscape & IT Corridor', 'తీరప్రాంత కొండలు & ఐటీ కారిడార్', 'Premier coastal residential corridor.', 'మధురవాడ ఆధునిక అపార్ట్‌మెంట్లు, విల్లాలకు ప్రధాన కేంద్రం.', '/images/hero-architecture.webp', 17.8195, 83.3472, 'Properties in Madhurawada | AK Groups', 'Explore apartments and villas in Madhurawada.'),
  ('visakhapatnam', 'Visakhapatnam', 'విశాఖపట్నం', 'Coastal Metropolis Across Beach & City Cores', 'తీరప్రాంత నగర నివాస ప్రాంతాలు', 'Complete coastal Andhra Pradesh property consultancy.', 'విశాఖపట్నం నగరంలో ప్రముఖ నివాస ప్రాంతాలు.', '/images/coastal-neighborhood.webp', 17.7386, 83.3186, 'Visakhapatnam Real Estate | AK Groups', 'Properties across Visakhapatnam.')
ON CONFLICT (slug) DO NOTHING;
