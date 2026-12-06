import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { toPublicPropertyIfVisible } from "@/lib/privacy/property-projection";
import { buildInitialSeedData, type DemoDatabaseShape } from "./seed-data";
import { createSupabaseServiceClient, isSupabaseConfigured } from "./supabase-client";
import type {
  AnalyticsEventRecord,
  AuditLogRecord,
  BlogPostRecord,
  CustomerSavedState,
  FollowUpTaskRecord,
  LeadActivityRecord,
  LeadRecord,
  LeadStage,
  LocationProfile,
  OwnerSubmissionRecord,
  ProjectRecord,
  PropertyCategory,
  PropertyRecord,
  PropertyStatus,
  PublicPropertyDTO,
  SessionUser,
  SiteVisitRecord,
  SiteVisitStatus,
  UserAccountRecord,
  WebsiteSettingsRecord,
} from "@/types/domain";

const DATA_DIR = path.join(process.cwd(), ".data");
const STORE_PATH = path.join(DATA_DIR, "demo-store.json");

function ensureDemoStore(): DemoDatabaseShape {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial = buildInitialSeedData();
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
  const raw = fs.readFileSync(STORE_PATH, "utf8");
  return JSON.parse(raw) as DemoDatabaseShape;
}

function writeDemoStore(data: DemoDatabaseShape): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpPath, STORE_PATH);
}

export function getRuntimeModeInfo() {
  const supabaseActive = isSupabaseConfigured();
  return {
    mode: supabaseActive ? ("supabase" as const) : ("demo" as const),
    isDemoMode: !supabaseActive,
    supabaseConfigured: supabaseActive,
  };
}

export interface PropertyFilterParams {
  intent?: string;
  category?: string;
  city?: string;
  locality?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  bathrooms?: number;
  minArea?: number;
  maxArea?: number;
  facing?: string;
  furnishing?: string;
  constructionStatus?: string;
  transactionType?: string;
  parking?: boolean;
  lift?: boolean;
  balcony?: boolean;
  loanAssistance?: boolean;
  amenity?: string;
  q?: string;
  sort?: "newest" | "price_asc" | "price_desc" | "area_desc" | "featured" | "updated";
  page?: number;
  pageSize?: number;
  featuredOnly?: boolean;
}

export interface PropertySearchResult {
  items: PublicPropertyDTO[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

function matchesSearchQuery(prop: PropertyRecord, q: string): boolean {
  const needle = q.toLowerCase();
  return (
    prop.title_en.toLowerCase().includes(needle) ||
    prop.title_te.toLowerCase().includes(needle) ||
    prop.locality.toLowerCase().includes(needle) ||
    prop.category.toLowerCase().includes(needle) ||
    prop.property_code.toLowerCase().includes(needle) ||
    prop.address_summary.toLowerCase().includes(needle) ||
    prop.description_en.toLowerCase().includes(needle)
  );
}

export async function getWebsiteSettings(): Promise<WebsiteSettingsRecord> {
  if (isSupabaseConfigured()) {
    const sb = createSupabaseServiceClient();
    if (sb) {
      const { data } = await sb.from("website_settings").select("*").eq("id", "default").maybeSingle();
      if (data) return data as WebsiteSettingsRecord;
    }
  }
  const db = ensureDemoStore();
  return db.website_settings;
}

export async function updateWebsiteSettings(
  patch: Partial<WebsiteSettingsRecord>,
  actor: SessionUser
): Promise<WebsiteSettingsRecord> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const sb = createSupabaseServiceClient();
    if (sb) {
      const { data, error } = await sb
        .from("website_settings")
        .update({ ...patch, updated_at: now })
        .eq("id", "default")
        .select("*")
        .single();
      if (!error && data) {
        await recordAuditLog(actor, "SETTINGS_UPDATED", "website_settings", "default", "Updated website settings.");
        return data as WebsiteSettingsRecord;
      }
    }
  }
  const db = ensureDemoStore();
  db.website_settings = {
    ...db.website_settings,
    ...patch,
    id: "default",
    updated_at: now,
  };
  db.audit_logs.unshift({
    id: `aud-${crypto.randomUUID().slice(0, 8)}`,
    actor_id: actor.id,
    actor_email: actor.email,
    actor_role: actor.role,
    action: "SETTINGS_UPDATED",
    entity_type: "website_settings",
    entity_id: "default",
    details: `Updated website settings (${Object.keys(patch).join(", ")})`,
    created_at: now,
  });
  writeDemoStore(db);
  return db.website_settings;
}

export async function listPublicProperties(
  filters: PropertyFilterParams = {}
): Promise<PropertySearchResult> {
  let rawProperties: PropertyRecord[];

  if (isSupabaseConfigured()) {
    const sb = createSupabaseServiceClient();
    if (sb) {
      const { data } = await sb
        .from("properties")
        .select("*, property_media(*), property_amenities(amenity_name), property_documents(*)");
      if (data) {
        rawProperties = data.map((row) => ({
          ...(row as unknown as PropertyRecord),
          owner_name: null,
          owner_phone: null,
          owner_email: null,
          internal_notes: null,
          amenities: Array.isArray(row.property_amenities)
            ? row.property_amenities.map((a: { amenity_name: string }) => a.amenity_name)
            : [],
          media: Array.isArray(row.property_media) ? row.property_media : [],
          documents: Array.isArray(row.property_documents) ? row.property_documents : [],
        }));
      } else {
        rawProperties = ensureDemoStore().properties;
      }
    } else {
      rawProperties = ensureDemoStore().properties;
    }
  } else {
    rawProperties = ensureDemoStore().properties;
  }

  let visible = rawProperties
    .map((p) => toPublicPropertyIfVisible(p))
    .filter((p): p is PublicPropertyDTO => p !== null);

  // Filter strictly on sanitized DTO attributes
  if (filters.featuredOnly) {
    visible = visible.filter((p) => p.featured);
  }
  if (filters.intent && filters.intent !== "all") {
    if (filters.intent === "buy") {
      visible = visible.filter((p) => p.listing_intent === "buy" || p.listing_intent === "new_project");
    } else {
      visible = visible.filter((p) => p.listing_intent === filters.intent);
    }
  }
  if (filters.category && filters.category !== "all") {
    visible = visible.filter((p) => p.category.toLowerCase() === filters.category!.toLowerCase());
  }
  if (filters.city && filters.city !== "all") {
    visible = visible.filter((p) => p.city.toLowerCase() === filters.city!.toLowerCase());
  }
  if (filters.locality && filters.locality !== "all") {
    const locNeedle = filters.locality.toLowerCase();
    visible = visible.filter(
      (p) => p.locality_slug.toLowerCase() === locNeedle || p.locality.toLowerCase() === locNeedle
    );
  }
  if (typeof filters.minPrice === "number" && Number.isFinite(filters.minPrice) && filters.minPrice > 0) {
    // Price-on-Request listings have price_inr === null and are excluded from strict numeric price range filters
    visible = visible.filter((p) => p.price_inr !== null && p.price_inr >= filters.minPrice!);
  }
  if (typeof filters.maxPrice === "number" && Number.isFinite(filters.maxPrice) && filters.maxPrice > 0) {
    visible = visible.filter((p) => p.price_inr !== null && p.price_inr <= filters.maxPrice!);
  }
  if (typeof filters.bedrooms === "number" && filters.bedrooms > 0) {
    visible = visible.filter((p) => (p.bedrooms ?? 0) >= filters.bedrooms!);
  }
  if (typeof filters.bathrooms === "number" && filters.bathrooms > 0) {
    visible = visible.filter((p) => (p.bathrooms ?? 0) >= filters.bathrooms!);
  }
  if (typeof filters.minArea === "number" && filters.minArea > 0) {
    visible = visible.filter((p) => {
      const area = p.built_up_area_sqft ?? (p.plot_area_sqyd ? p.plot_area_sqyd * 9 : 0);
      return area >= filters.minArea!;
    });
  }
  if (typeof filters.maxArea === "number" && filters.maxArea > 0) {
    visible = visible.filter((p) => {
      const area = p.built_up_area_sqft ?? (p.plot_area_sqyd ? p.plot_area_sqyd * 9 : 0);
      return area > 0 && area <= filters.maxArea!;
    });
  }
  if (filters.facing && filters.facing !== "all") {
    visible = visible.filter((p) => p.facing?.toLowerCase() === filters.facing!.toLowerCase());
  }
  if (filters.furnishing && filters.furnishing !== "all") {
    visible = visible.filter((p) => p.furnishing === filters.furnishing);
  }
  if (filters.constructionStatus && filters.constructionStatus !== "all") {
    visible = visible.filter((p) => p.construction_status === filters.constructionStatus);
  }
  if (filters.transactionType && filters.transactionType !== "all") {
    visible = visible.filter((p) => p.transaction_type === filters.transactionType);
  }
  if (filters.parking) {
    visible = visible.filter((p) => p.parking_spaces > 0);
  }
  if (filters.lift) {
    visible = visible.filter((p) => p.has_lift);
  }
  if (filters.balcony) {
    visible = visible.filter((p) => p.balconies > 0);
  }
  if (filters.loanAssistance) {
    visible = visible.filter((p) => p.loan_assistance_available);
  }
  if (filters.amenity) {
    const amNeedle = filters.amenity.toLowerCase();
    visible = visible.filter((p) => p.amenities.some((a) => a.toLowerCase().includes(amNeedle)));
  }
  if (filters.q && filters.q.trim()) {
    const sourceLookup = new Map(rawProperties.map((r) => [r.id, r]));
    visible = visible.filter((p) => {
      const full = sourceLookup.get(p.id);
      return full ? matchesSearchQuery(full, filters.q!) : false;
    });
  }

  // Sorting
  const sort = filters.sort ?? "featured";
  visible.sort((a, b) => {
    if (sort === "price_asc") {
      if (a.price_inr === null && b.price_inr === null) return 0;
      if (a.price_inr === null) return 1;
      if (b.price_inr === null) return -1;
      return a.price_inr - b.price_inr;
    }
    if (sort === "price_desc") {
      if (a.price_inr === null && b.price_inr === null) return 0;
      if (a.price_inr === null) return 1;
      if (b.price_inr === null) return -1;
      return b.price_inr - a.price_inr;
    }
    if (sort === "area_desc") {
      const areaA = a.built_up_area_sqft ?? (a.plot_area_sqyd ? a.plot_area_sqyd * 9 : 0);
      const areaB = b.built_up_area_sqft ?? (b.plot_area_sqyd ? b.plot_area_sqyd * 9 : 0);
      return areaB - areaA;
    }
    if (sort === "updated") {
      return b.updated_at.localeCompare(a.updated_at);
    }
    if (sort === "newest") {
      return b.created_at.localeCompare(a.created_at);
    }
    // featured default
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return b.views_count - a.views_count;
  });

  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.max(1, Math.min(48, filters.pageSize ?? 12));
  const total = visible.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = (page - 1) * pageSize;

  return {
    items: visible.slice(start, start + pageSize),
    total,
    page,
    pageSize,
    totalPages,
  };
}

export async function getPublicPropertyBySlug(slug: string): Promise<PublicPropertyDTO | null> {
  const db = ensureDemoStore();
  const match = db.properties.find((p) => p.slug === slug || p.id === slug || p.property_code === slug);
  return toPublicPropertyIfVisible(match);
}

export async function getPublicPropertiesByIds(ids: string[]): Promise<PublicPropertyDTO[]> {
  if (!ids.length) return [];
  const db = ensureDemoStore();
  const idSet = new Set(ids);
  return db.properties
    .filter((p) => idSet.has(p.id) || idSet.has(p.property_code))
    .map((p) => toPublicPropertyIfVisible(p))
    .filter((p): p is PublicPropertyDTO => p !== null);
}

export async function getInventoryCounts(): Promise<{
  byCategory: Record<string, number>;
  byLocation: Record<string, number>;
  totalPublished: number;
}> {
  const { items } = await listPublicProperties({ pageSize: 48 });
  const byCategory: Record<string, number> = {};
  const byLocation: Record<string, number> = {};

  for (const item of items) {
    byCategory[item.category] = (byCategory[item.category] ?? 0) + 1;
    byLocation[item.locality_slug] = (byLocation[item.locality_slug] ?? 0) + 1;
  }

  return {
    byCategory,
    byLocation,
    totalPublished: items.length,
  };
}

export async function listLocations(): Promise<LocationProfile[]> {
  return ensureDemoStore().locations;
}

export async function getLocationBySlug(slug: string): Promise<LocationProfile | null> {
  return ensureDemoStore().locations.find((l) => l.slug === slug) ?? null;
}

export async function listProjects(): Promise<ProjectRecord[]> {
  return ensureDemoStore().projects;
}

export async function getProjectBySlug(slug: string): Promise<ProjectRecord | null> {
  return ensureDemoStore().projects.find((p) => p.slug === slug || p.id === slug) ?? null;
}

export async function listPublishedBlogPosts(): Promise<BlogPostRecord[]> {
  return ensureDemoStore().blog_posts.filter((b) => b.published);
}

export async function listAllBlogPostsAdmin(): Promise<BlogPostRecord[]> {
  return ensureDemoStore().blog_posts;
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPostRecord | null> {
  return ensureDemoStore().blog_posts.find((b) => b.slug === slug && b.published) ?? null;
}

export async function upsertBlogPost(
  payload: Omit<BlogPostRecord, "id" | "created_at" | "updated_at"> & { id?: string },
  actor: SessionUser
): Promise<BlogPostRecord> {
  const db = ensureDemoStore();
  const now = new Date().toISOString();
  if (payload.id) {
    const idx = db.blog_posts.findIndex((b) => b.id === payload.id);
    if (idx >= 0) {
      db.blog_posts[idx] = { ...db.blog_posts[idx], ...payload, updated_at: now };
      await appendAudit(db, actor, "BLOG_UPDATED", "blog_post", payload.id, `Updated blog: ${payload.title_en}`);
      writeDemoStore(db);
      return db.blog_posts[idx];
    }
  }
  const created: BlogPostRecord = {
    ...payload,
    id: `blog-${crypto.randomUUID().slice(0, 8)}`,
    created_at: now,
    updated_at: now,
  };
  db.blog_posts.unshift(created);
  await appendAudit(db, actor, "BLOG_CREATED", "blog_post", created.id, `Created blog: ${created.title_en}`);
  writeDemoStore(db);
  return created;
}

// ============================================================================
// ADMIN PROPERTY MANAGEMENT
// ============================================================================

export async function listAllPropertiesAdmin(): Promise<PropertyRecord[]> {
  const db = ensureDemoStore();
  return [...db.properties].sort((a, b) => b.updated_at.localeCompare(a.updated_at));
}

export async function getAdminPropertyById(id: string): Promise<PropertyRecord | null> {
  const db = ensureDemoStore();
  return db.properties.find((p) => p.id === id) ?? null;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 72);
}

export async function createAdminProperty(
  input: Omit<
    PropertyRecord,
    "id" | "property_code" | "slug" | "views_count" | "created_at" | "updated_at" | "media" | "documents" | "specifications"
  > & {
    image_urls?: string[];
    floor_plan_url?: string | null;
    specifications?: Record<string, string>;
  },
  actor: SessionUser
): Promise<PropertyRecord> {
  const db = ensureDemoStore();
  const now = new Date().toISOString();
  const id = `prop-${crypto.randomUUID().slice(0, 8)}`;
  const nextNum = db.properties.length + 1;
  const property_code = `AKG-${String(nextNum).padStart(3, "0")}-${crypto.randomBytes(1).toString("hex").toUpperCase()}`;
  const slug = `${slugify(input.title_en)}-${crypto.randomBytes(2).toString("hex")}`;

  const images = (input.image_urls && input.image_urls.length > 0
    ? input.image_urls
    : ["/properties/apartment-exterior.webp"]
  ).map((url, idx) => ({
    id: `med-${crypto.randomUUID().slice(0, 8)}`,
    property_id: id,
    url,
    type: "image" as const,
    caption: input.title_en,
    is_illustrative: input.is_demo_sample,
    sort_order: idx + 1,
    created_at: now,
  }));

  if (input.floor_plan_url) {
    images.push({
      id: `med-${crypto.randomUUID().slice(0, 8)}`,
      property_id: id,
      url: input.floor_plan_url,
      type: "floor_plan" as unknown as "image",
      caption: "Floor plan",
      is_illustrative: input.is_demo_sample,
      sort_order: images.length + 1,
      created_at: now,
    });
  }

  const record: PropertyRecord = {
    ...input,
    id,
    property_code,
    slug,
    specifications: input.specifications ?? {},
    media: images,
    documents: [],
    views_count: 0,
    created_at: now,
    updated_at: now,
  };

  db.properties.unshift(record);
  await appendAudit(db, actor, "PROPERTY_CREATED", "property", id, `Created ${property_code}: ${record.title_en}`);
  writeDemoStore(db);
  return record;
}

export async function updateAdminProperty(
  id: string,
  patch: Partial<PropertyRecord> & { image_urls?: string[] },
  actor: SessionUser
): Promise<PropertyRecord | null> {
  const db = ensureDemoStore();
  const idx = db.properties.findIndex((p) => p.id === id);
  if (idx < 0) return null;
  const now = new Date().toISOString();
  const current = db.properties[idx];

  let nextMedia = current.media;
  if (Array.isArray(patch.image_urls)) {
    const floorPlans = current.media.filter((m) => m.type === "floor_plan");
    const newImages = patch.image_urls.map((url, i) => ({
      id: `med-${crypto.randomUUID().slice(0, 8)}`,
      property_id: id,
      url,
      type: "image" as const,
      caption: patch.title_en ?? current.title_en,
      is_illustrative: patch.is_demo_sample ?? current.is_demo_sample,
      sort_order: i + 1,
      created_at: now,
    }));
    nextMedia = [...newImages, ...floorPlans];
  }

  const { image_urls: _unused, ...cleanPatch } = patch;
  void _unused;

  const updated: PropertyRecord = {
    ...current,
    ...cleanPatch,
    media: patch.media ?? nextMedia,
    updated_at: now,
  };

  db.properties[idx] = updated;
  await appendAudit(
    db,
    actor,
    "PROPERTY_UPDATED",
    "property",
    id,
    `Updated ${updated.property_code} (status: ${updated.status})`
  );
  writeDemoStore(db);
  return updated;
}

export async function duplicateAdminProperty(id: string, actor: SessionUser): Promise<PropertyRecord | null> {
  const db = ensureDemoStore();
  const src = db.properties.find((p) => p.id === id);
  if (!src) return null;
  const now = new Date().toISOString();
  const newId = `prop-${crypto.randomUUID().slice(0, 8)}`;
  const copyCode = `${src.property_code}-COPY-${crypto.randomBytes(1).toString("hex").toUpperCase()}`;
  const clone: PropertyRecord = {
    ...structuredClone(src),
    id: newId,
    property_code: copyCode,
    slug: `${src.slug}-copy-${crypto.randomBytes(2).toString("hex")}`,
    title_en: `${src.title_en} (Copy)`,
    title_te: src.title_te ? `${src.title_te} (కాపీ)` : "",
    status: "draft",
    featured: false,
    views_count: 0,
    created_at: now,
    updated_at: now,
  };
  clone.media = clone.media.map((m) => ({
    ...m,
    id: `med-${crypto.randomUUID().slice(0, 8)}`,
    property_id: newId,
  }));
  db.properties.unshift(clone);
  await appendAudit(db, actor, "PROPERTY_DUPLICATED", "property", newId, `Duplicated ${src.property_code} as ${copyCode}`);
  writeDemoStore(db);
  return clone;
}

// ============================================================================
// LEADS, CRM ACTIVITIES, TASKS & SITE VISITS
// ============================================================================

export async function createLead(
  input: Omit<
    LeadRecord,
    | "id"
    | "stage"
    | "assigned_to_user_id"
    | "assigned_to_name"
    | "follow_up_date"
    | "internal_notes"
    | "created_at"
    | "updated_at"
  >
): Promise<LeadRecord> {
  const db = ensureDemoStore();
  const now = new Date().toISOString();
  const id = `lead-${crypto.randomUUID().slice(0, 8)}`;

  if (isSupabaseConfigured()) {
    const sb = createSupabaseServiceClient();
    if (sb) {
      const { data, error } = await sb
        .from("leads")
        .insert({
          full_name: input.full_name,
          phone: input.phone,
          email: input.email,
          preferred_contact_method: input.preferred_contact_method,
          preferred_language: input.preferred_language,
          property_id: input.property_id,
          property_code: input.property_code,
          property_title: input.property_title,
          budget_range: input.budget_range,
          preferred_location: input.preferred_location,
          message: input.message,
          form_type: input.form_type,
          stage: "new",
          consent_accepted: input.consent_accepted,
          utm_source: input.utm_source,
          utm_medium: input.utm_medium,
          utm_campaign: input.utm_campaign,
          landing_page: input.landing_page,
          referral_source: input.referral_source,
          customer_user_id: input.customer_user_id,
        })
        .select("*")
        .single();
      if (!error && data) return data as LeadRecord;
    }
  }

  const record: LeadRecord = {
    ...input,
    id,
    stage: "new",
    assigned_to_user_id: null,
    assigned_to_name: null,
    follow_up_date: null,
    internal_notes: "",
    created_at: now,
    updated_at: now,
  };

  db.leads.unshift(record);
  db.lead_activities.unshift({
    id: `act-${crypto.randomUUID().slice(0, 8)}`,
    lead_id: id,
    actor_id: null,
    actor_name: "Public Website",
    action_type: "created",
    note: `Submitted via ${input.form_type}${input.property_code ? ` for ${input.property_code}` : ""}.`,
    created_at: now,
  });
  db.analytics_events.unshift({
    id: `ev-${crypto.randomUUID().slice(0, 8)}`,
    event_name: "enquiry_submitted",
    property_id: input.property_id,
    path: input.landing_page || "/",
    utm_source: input.utm_source,
    utm_medium: input.utm_medium,
    utm_campaign: input.utm_campaign,
    metadata: { form_type: input.form_type },
    created_at: now,
  });
  writeDemoStore(db);
  return record;
}

export async function listLeadsAdmin(): Promise<LeadRecord[]> {
  const db = ensureDemoStore();
  return [...db.leads].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function getLeadActivities(leadId?: string): Promise<LeadActivityRecord[]> {
  const db = ensureDemoStore();
  if (!leadId) return db.lead_activities;
  return db.lead_activities.filter((a) => a.lead_id === leadId);
}

export async function updateLeadAdmin(
  leadId: string,
  patch: {
    stage?: LeadStage;
    assigned_to_user_id?: string | null;
    follow_up_date?: string | null;
    internal_notes?: string;
    note_to_log?: string;
  },
  actor: SessionUser
): Promise<LeadRecord | null> {
  const db = ensureDemoStore();
  const idx = db.leads.findIndex((l) => l.id === leadId);
  if (idx < 0) return null;
  const now = new Date().toISOString();
  const current = db.leads[idx];

  let assignedName = current.assigned_to_name;
  if (patch.assigned_to_user_id !== undefined) {
    if (!patch.assigned_to_user_id) {
      assignedName = null;
    } else {
      const staff = db.users.find((u) => u.id === patch.assigned_to_user_id);
      assignedName = staff ? staff.full_name : null;
    }
  }

  const updated: LeadRecord = {
    ...current,
    stage: patch.stage ?? current.stage,
    assigned_to_user_id:
      patch.assigned_to_user_id !== undefined ? patch.assigned_to_user_id : current.assigned_to_user_id,
    assigned_to_name: assignedName,
    follow_up_date: patch.follow_up_date !== undefined ? patch.follow_up_date : current.follow_up_date,
    internal_notes: patch.internal_notes !== undefined ? patch.internal_notes : current.internal_notes,
    updated_at: now,
  };

  db.leads[idx] = updated;

  if (patch.stage && patch.stage !== current.stage) {
    db.lead_activities.unshift({
      id: `act-${crypto.randomUUID().slice(0, 8)}`,
      lead_id: leadId,
      actor_id: actor.id,
      actor_name: actor.full_name,
      action_type: "stage_changed",
      note: `Moved lead from ${current.stage} to ${patch.stage}.`,
      created_at: now,
    });
  }
  if (patch.note_to_log && patch.note_to_log.trim()) {
    db.lead_activities.unshift({
      id: `act-${crypto.randomUUID().slice(0, 8)}`,
      lead_id: leadId,
      actor_id: actor.id,
      actor_name: actor.full_name,
      action_type: "note_added",
      note: patch.note_to_log.trim(),
      created_at: now,
    });
  }

  await appendAudit(db, actor, "LEAD_UPDATED", "lead", leadId, `Lead ${updated.full_name} updated (${updated.stage})`);
  writeDemoStore(db);
  return updated;
}

export async function createSiteVisitRequest(
  input: Omit<
    SiteVisitRecord,
    "id" | "lead_id" | "status" | "assigned_staff_id" | "assigned_staff_name" | "internal_notes" | "created_at" | "updated_at"
  > & {
    utm_source?: string | null;
    utm_medium?: string | null;
    utm_campaign?: string | null;
    landing_page?: string | null;
  }
): Promise<{ visit: SiteVisitRecord; lead: LeadRecord }> {
  const db = ensureDemoStore();
  const now = new Date().toISOString();
  const leadId = `lead-${crypto.randomUUID().slice(0, 8)}`;
  const visitId = `visit-${crypto.randomUUID().slice(0, 8)}`;

  const lead: LeadRecord = {
    id: leadId,
    full_name: input.customer_name,
    phone: input.contact_number,
    email: null,
    preferred_contact_method: "phone",
    preferred_language: "en",
    property_id: input.property_id,
    property_code: input.property_code,
    property_title: input.property_title,
    budget_range: null,
    preferred_location: null,
    message: `Site visit requested for ${input.preferred_date} at ${input.preferred_time} (${input.visitors_count} visitors). ${input.additional_requirements}`.trim(),
    form_type: "site_visit",
    stage: "new",
    assigned_to_user_id: null,
    assigned_to_name: null,
    follow_up_date: input.preferred_date,
    internal_notes: "Auto-created from site visit request; pending confirmation.",
    consent_accepted: true,
    utm_source: input.utm_source ?? null,
    utm_medium: input.utm_medium ?? null,
    utm_campaign: input.utm_campaign ?? null,
    landing_page: input.landing_page ?? null,
    referral_source: "Site Visit Form",
    customer_user_id: input.customer_user_id,
    created_at: now,
    updated_at: now,
  };

  // Site visit ALWAYS starts as 'pending' until confirmed by staff
  const visit: SiteVisitRecord = {
    id: visitId,
    property_id: input.property_id,
    property_code: input.property_code,
    property_title: input.property_title,
    lead_id: leadId,
    customer_user_id: input.customer_user_id,
    customer_name: input.customer_name,
    contact_number: input.contact_number,
    preferred_date: input.preferred_date,
    preferred_time: input.preferred_time,
    visitors_count: input.visitors_count,
    additional_requirements: input.additional_requirements,
    status: "pending",
    assigned_staff_id: null,
    assigned_staff_name: null,
    internal_notes: "Pending confirmation by advisory team.",
    created_at: now,
    updated_at: now,
  };

  db.leads.unshift(lead);
  db.site_visits.unshift(visit);
  db.lead_activities.unshift({
    id: `act-${crypto.randomUUID().slice(0, 8)}`,
    lead_id: leadId,
    actor_id: null,
    actor_name: "Public Website",
    action_type: "created",
    note: `Site visit requested for ${input.preferred_date} ${input.preferred_time}.`,
    created_at: now,
  });
  db.analytics_events.unshift({
    id: `ev-${crypto.randomUUID().slice(0, 8)}`,
    event_name: "site_visit_requested",
    property_id: input.property_id,
    path: input.landing_page || "/",
    utm_source: input.utm_source ?? null,
    utm_medium: input.utm_medium ?? null,
    utm_campaign: input.utm_campaign ?? null,
    metadata: { preferred_date: input.preferred_date },
    created_at: now,
  });

  writeDemoStore(db);
  return { visit, lead };
}

export async function listSiteVisitsAdmin(): Promise<SiteVisitRecord[]> {
  const db = ensureDemoStore();
  return [...db.site_visits].sort((a, b) => a.preferred_date.localeCompare(b.preferred_date));
}

export async function updateSiteVisitAdmin(
  visitId: string,
  patch: {
    status?: SiteVisitStatus;
    preferred_date?: string;
    preferred_time?: string;
    assigned_staff_id?: string | null;
    internal_notes?: string;
  },
  actor: SessionUser
): Promise<SiteVisitRecord | null> {
  const db = ensureDemoStore();
  const idx = db.site_visits.findIndex((v) => v.id === visitId);
  if (idx < 0) return null;
  const now = new Date().toISOString();
  const current = db.site_visits[idx];

  let staffName = current.assigned_staff_name;
  if (patch.assigned_staff_id !== undefined) {
    if (!patch.assigned_staff_id) {
      staffName = null;
    } else {
      const staff = db.users.find((u) => u.id === patch.assigned_staff_id);
      staffName = staff ? staff.full_name : null;
    }
  }

  const updated: SiteVisitRecord = {
    ...current,
    status: patch.status ?? current.status,
    preferred_date: patch.preferred_date ?? current.preferred_date,
    preferred_time: patch.preferred_time ?? current.preferred_time,
    assigned_staff_id:
      patch.assigned_staff_id !== undefined ? patch.assigned_staff_id : current.assigned_staff_id,
    assigned_staff_name: staffName,
    internal_notes: patch.internal_notes ?? current.internal_notes,
    updated_at: now,
  };
  db.site_visits[idx] = updated;

  // Sync linked lead stage if confirmed or completed
  if (updated.lead_id) {
    const lIdx = db.leads.findIndex((l) => l.id === updated.lead_id);
    if (lIdx >= 0) {
      if (updated.status === "confirmed") db.leads[lIdx].stage = "site_visit_scheduled";
      if (updated.status === "completed") db.leads[lIdx].stage = "site_visit_completed";
      db.leads[lIdx].updated_at = now;
    }
    db.lead_activities.unshift({
      id: `act-${crypto.randomUUID().slice(0, 8)}`,
      lead_id: updated.lead_id,
      actor_id: actor.id,
      actor_name: actor.full_name,
      action_type: "visit_updated",
      note: `Site visit status set to ${updated.status} (${updated.preferred_date} ${updated.preferred_time}).`,
      created_at: now,
    });
  }

  await appendAudit(
    db,
    actor,
    "SITE_VISIT_UPDATED",
    "site_visit",
    visitId,
    `Updated site visit for ${updated.customer_name} to ${updated.status}`
  );
  writeDemoStore(db);
  return updated;
}

// ============================================================================
// OWNER SUBMISSIONS (MODERATION QUEUE)
// ============================================================================

export async function createOwnerSubmission(
  input: Omit<
    OwnerSubmissionRecord,
    "id" | "status" | "moderator_notes" | "converted_property_id" | "created_at" | "updated_at"
  >
): Promise<OwnerSubmissionRecord> {
  const db = ensureDemoStore();
  const now = new Date().toISOString();
  const record: OwnerSubmissionRecord = {
    ...input,
    id: `sub-${crypto.randomUUID().slice(0, 8)}`,
    // NEVER auto-publish owner-submitted properties
    status: "pending_review",
    moderator_notes: "Awaiting admin moderation and property verification.",
    converted_property_id: null,
    created_at: now,
    updated_at: now,
  };
  db.owner_submissions.unshift(record);
  writeDemoStore(db);
  return record;
}

export async function listOwnerSubmissionsAdmin(): Promise<OwnerSubmissionRecord[]> {
  return [...ensureDemoStore().owner_submissions].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function reviewOwnerSubmissionAdmin(
  submissionId: string,
  action: "approve_to_draft" | "reject" | "mark_approved",
  moderatorNotes: string,
  actor: SessionUser
): Promise<{ submission: OwnerSubmissionRecord; draftProperty?: PropertyRecord } | null> {
  const db = ensureDemoStore();
  const idx = db.owner_submissions.findIndex((s) => s.id === submissionId);
  if (idx < 0) return null;
  const now = new Date().toISOString();
  const sub = db.owner_submissions[idx];

  if (action === "reject") {
    sub.status = "rejected";
    sub.moderator_notes = moderatorNotes || "Submission declined during review.";
    sub.updated_at = now;
    await appendAudit(db, actor, "OWNER_SUBMISSION_REJECTED", "owner_submission", submissionId, sub.moderator_notes);
    writeDemoStore(db);
    return { submission: sub };
  }

  if (action === "mark_approved") {
    sub.status = "approved";
    sub.moderator_notes = moderatorNotes || "Approved by admin.";
    sub.updated_at = now;
    await appendAudit(db, actor, "OWNER_SUBMISSION_APPROVED", "owner_submission", submissionId, sub.moderator_notes);
    writeDemoStore(db);
    return { submission: sub };
  }

  // Convert into a DRAFT property (still requires explicit admin publish!)
  const draftProperty = await createAdminProperty(
    {
      title_en: `${sub.property_type} in ${sub.property_location}`,
      title_te: "",
      description_en: sub.description,
      description_te: "",
      category: sub.property_type as PropertyCategory,
      listing_intent: sub.listing_intent,
      transaction_type: "resale",
      status: "draft",
      featured: false,
      is_demo_sample: false,
      is_verified_listing: false,
      city: "Visakhapatnam",
      locality: sub.property_location,
      locality_slug: slugify(sub.property_location) || "visakhapatnam",
      address_summary: sub.property_location,
      latitude: 17.71,
      longitude: 83.25,
      hide_exact_coordinates: true,
      is_price_on_request: true,
      price_inr: null,
      price_negotiable: null,
      show_negotiability: false,
      price_unit: sub.listing_intent === "rent" ? "per_month" : "total",
      bedrooms: sub.bedrooms,
      bathrooms: sub.bedrooms,
      built_up_area_sqft: sub.built_up_area_sqft,
      carpet_area_sqft: null,
      plot_area_sqyd: sub.plot_area_sqyd,
      facing: (sub.facing as PropertyRecord["facing"]) ?? null,
      floor_number: null,
      total_floors: null,
      parking_spaces: 1,
      has_lift: false,
      balconies: 1,
      furnishing: "unfurnished",
      construction_status: "ready_to_move",
      construction_year: null,
      availability_label_en: "Pending Verification",
      availability_label_te: "పరిశీలనలో ఉంది",
      loan_assistance_available: true,
      approval_info: null,
      virtual_tour_url: null,
      project_id: null,
      owner_name: sub.full_name,
      owner_phone: sub.phone,
      owner_email: null,
      internal_notes: `Converted from owner submission ${sub.id}. Expected price stated by owner: ${sub.expected_price}. ${moderatorNotes}`,
      amenities: [],
      nearby_highlights: [],
      image_urls: sub.image_urls.length ? sub.image_urls : ["/properties/apartment-exterior.webp"],
    },
    actor
  );

  // Re-read store because createAdminProperty wrote to disk
  const fresh = ensureDemoStore();
  const freshIdx = fresh.owner_submissions.findIndex((s) => s.id === submissionId);
  fresh.owner_submissions[freshIdx].status = "converted_to_draft";
  fresh.owner_submissions[freshIdx].converted_property_id = draftProperty.id;
  fresh.owner_submissions[freshIdx].moderator_notes =
    moderatorNotes || `Converted to draft listing ${draftProperty.property_code}`;
  fresh.owner_submissions[freshIdx].updated_at = now;
  await appendAudit(
    fresh,
    actor,
    "OWNER_SUBMISSION_CONVERTED",
    "owner_submission",
    submissionId,
    `Converted submission into draft ${draftProperty.property_code}`
  );
  writeDemoStore(fresh);
  return { submission: fresh.owner_submissions[freshIdx], draftProperty };
}

// ============================================================================
// TASKS, TEAM, AUDIT LOGS, ANALYTICS & CUSTOMER SAVED STATE
// ============================================================================

export async function listFollowUpTasksAdmin(): Promise<FollowUpTaskRecord[]> {
  return [...ensureDemoStore().follow_up_tasks].sort((a, b) => a.due_date.localeCompare(b.due_date));
}

export async function createOrUpdateTaskAdmin(
  payload: Partial<FollowUpTaskRecord> & { title?: string; id?: string },
  actor: SessionUser
): Promise<FollowUpTaskRecord> {
  const db = ensureDemoStore();
  const now = new Date().toISOString();
  if (payload.id) {
    const idx = db.follow_up_tasks.findIndex((t) => t.id === payload.id);
    if (idx >= 0) {
      db.follow_up_tasks[idx] = { ...db.follow_up_tasks[idx], ...payload, updated_at: now };
      writeDemoStore(db);
      return db.follow_up_tasks[idx];
    }
  }
  const staff = payload.assigned_to_user_id
    ? db.users.find((u) => u.id === payload.assigned_to_user_id)
    : undefined;
  const created: FollowUpTaskRecord = {
    id: `task-${crypto.randomUUID().slice(0, 8)}`,
    lead_id: payload.lead_id ?? null,
    title: payload.title || "Follow up with prospect",
    due_date: payload.due_date || now,
    priority: payload.priority || "medium",
    status: payload.status || "pending",
    assigned_to_user_id: payload.assigned_to_user_id ?? actor.id,
    assigned_to_name: staff?.full_name ?? actor.full_name,
    created_at: now,
    updated_at: now,
  };
  db.follow_up_tasks.unshift(created);
  await appendAudit(db, actor, "TASK_CREATED", "task", created.id, created.title);
  writeDemoStore(db);
  return created;
}

export async function listUsersAdmin(): Promise<Array<Omit<UserAccountRecord, "password_hash">>> {
  return ensureDemoStore().users.map(({ password_hash: _ph, ...safe }) => {
    void _ph;
    return safe;
  });
}

export async function findUserByEmail(email: string): Promise<UserAccountRecord | null> {
  const normalized = email.trim().toLowerCase();
  return ensureDemoStore().users.find((u) => u.email.toLowerCase() === normalized) ?? null;
}

export async function createCustomerUser(input: {
  email: string;
  full_name: string;
  phone?: string;
  password_hash: string;
}): Promise<UserAccountRecord> {
  const db = ensureDemoStore();
  const now = new Date().toISOString();
  const created: UserAccountRecord = {
    id: `usr-${crypto.randomUUID().slice(0, 8)}`,
    email: input.email.trim().toLowerCase(),
    full_name: input.full_name.trim(),
    phone: input.phone ?? null,
    role: "customer",
    password_hash: input.password_hash,
    active: true,
    preferred_language: "en",
    created_at: now,
    updated_at: now,
  };
  db.users.push(created);
  db.customer_saved_states[created.id] = {
    user_id: created.id,
    favorite_property_ids: [],
    saved_searches: [],
    notifications_enabled: true,
    updated_at: now,
  };
  writeDemoStore(db);
  return created;
}

export async function createStaffUserAdmin(
  input: {
    email: string;
    full_name: string;
    phone?: string;
    role: UserAccountRecord["role"];
    password_hash: string;
  },
  actor: SessionUser
): Promise<Omit<UserAccountRecord, "password_hash">> {
  const db = ensureDemoStore();
  const now = new Date().toISOString();
  const created: UserAccountRecord = {
    id: `usr-${crypto.randomUUID().slice(0, 8)}`,
    email: input.email.trim().toLowerCase(),
    full_name: input.full_name.trim(),
    phone: input.phone ?? null,
    role: input.role,
    password_hash: input.password_hash,
    active: true,
    preferred_language: "en",
    created_at: now,
    updated_at: now,
  };
  db.users.push(created);
  await appendAudit(
    db,
    actor,
    "STAFF_USER_CREATED",
    "user",
    created.id,
    `Created account ${created.email} (${created.role})`
  );
  writeDemoStore(db);
  const { password_hash: _ph, ...safe } = created;
  void _ph;
  return safe;
}

export async function updateUserRoleOrStatusAdmin(
  userId: string,
  patch: { role?: UserAccountRecord["role"]; active?: boolean },
  actor: SessionUser
): Promise<Omit<UserAccountRecord, "password_hash"> | null> {
  const db = ensureDemoStore();
  const idx = db.users.findIndex((u) => u.id === userId);
  if (idx < 0) return null;
  const now = new Date().toISOString();
  db.users[idx] = {
    ...db.users[idx],
    role: patch.role ?? db.users[idx].role,
    active: patch.active ?? db.users[idx].active,
    updated_at: now,
  };
  await appendAudit(
    db,
    actor,
    "USER_UPDATED",
    "user",
    userId,
    `Updated ${db.users[idx].email} (role=${db.users[idx].role}, active=${db.users[idx].active})`
  );
  writeDemoStore(db);
  const { password_hash: _ph, ...safe } = db.users[idx];
  void _ph;
  return safe;
}

export async function getCustomerPortalData(userId: string) {
  const db = ensureDemoStore();
  const saved = db.customer_saved_states[userId] ?? {
    user_id: userId,
    favorite_property_ids: [],
    saved_searches: [],
    notifications_enabled: true,
    updated_at: new Date().toISOString(),
  };
  const leads = db.leads.filter((l) => l.customer_user_id === userId);
  const visits = db.site_visits.filter((v) => v.customer_user_id === userId);
  const favoriteProperties = await getPublicPropertiesByIds(saved.favorite_property_ids);
  return { saved, favoriteProperties, leads, visits };
}

export async function updateCustomerSavedState(
  userId: string,
  patch: Partial<Pick<CustomerSavedState, "favorite_property_ids" | "saved_searches" | "notifications_enabled">>
): Promise<CustomerSavedState> {
  const db = ensureDemoStore();
  const now = new Date().toISOString();
  const existing = db.customer_saved_states[userId] ?? {
    user_id: userId,
    favorite_property_ids: [],
    saved_searches: [],
    notifications_enabled: true,
    updated_at: now,
  };
  db.customer_saved_states[userId] = {
    ...existing,
    ...patch,
    user_id: userId,
    updated_at: now,
  };
  writeDemoStore(db);
  return db.customer_saved_states[userId];
}

export async function recordAnalyticsEvent(
  event: Omit<AnalyticsEventRecord, "id" | "created_at">
): Promise<void> {
  const db = ensureDemoStore();
  const now = new Date().toISOString();
  db.analytics_events.unshift({
    ...event,
    id: `ev-${crypto.randomUUID().slice(0, 8)}`,
    created_at: now,
  });
  if (event.event_name === "property_view" && event.property_id) {
    const pIdx = db.properties.findIndex((p) => p.id === event.property_id);
    if (pIdx >= 0) {
      db.properties[pIdx].views_count += 1;
    }
  }
  if (db.analytics_events.length > 1000) {
    db.analytics_events = db.analytics_events.slice(0, 1000);
  }
  writeDemoStore(db);
}

export async function listAuditLogsAdmin(): Promise<AuditLogRecord[]> {
  return [...ensureDemoStore().audit_logs].slice(0, 200);
}

export async function getAdminOverviewMetrics(daysRange = 30) {
  const db = ensureDemoStore();
  const cutoff = Date.now() - daysRange * 24 * 60 * 60 * 1000;

  const properties = db.properties;
  const totalProperties = properties.length;
  const publishedStatuses = new Set<PropertyStatus>([
    "published",
    "available",
    "under_negotiation",
    "reserved",
    "sold",
    "rented",
  ]);
  const publishedProperties = properties.filter((p) => publishedStatuses.has(p.status)).length;
  const availableProperties = properties.filter((p) => p.status === "available" || p.status === "published").length;
  const soldProperties = properties.filter((p) => p.status === "sold").length;
  const reservedProperties = properties.filter((p) => p.status === "reserved" || p.status === "under_negotiation").length;

  const filteredLeads = db.leads.filter((l) => new Date(l.created_at).getTime() >= cutoff);
  const newEnquiries = filteredLeads.filter((l) => l.stage === "new").length;
  const convertedLeads = filteredLeads.filter((l) => l.stage === "converted").length;
  const conversionRate =
    filteredLeads.length > 0 ? Math.round((convertedLeads / filteredLeads.length) * 1000) / 10 : 0;

  const pendingFollowUps = db.follow_up_tasks.filter((t) => t.status !== "completed").length;
  const upcomingSiteVisits = db.site_visits.filter(
    (v) => v.status === "pending" || v.status === "confirmed" || v.status === "rescheduled"
  ).length;
  const pendingOwnerSubmissions = db.owner_submissions.filter((s) => s.status === "pending_review").length;

  const sourceMap = new Map<string, number>();
  for (const lead of filteredLeads) {
    const src = lead.utm_source || lead.referral_source || "Direct";
    sourceMap.set(src, (sourceMap.get(src) ?? 0) + 1);
  }
  const enquiriesBySource = Array.from(sourceMap.entries()).map(([source, count]) => ({
    source,
    count,
  }));

  const stageCountsMap = new Map<string, number>();
  for (const lead of db.leads) {
    stageCountsMap.set(lead.stage, (stageCountsMap.get(lead.stage) ?? 0) + 1);
  }
  const leadsByStage = Array.from(stageCountsMap.entries()).map(([stage, count]) => ({
    stage,
    count,
  }));

  const mostViewedProperties = [...properties]
    .sort((a, b) => b.views_count - a.views_count)
    .slice(0, 5)
    .map((p) => ({
      id: p.id,
      property_code: p.property_code,
      title: p.title_en,
      locality: p.locality,
      views: p.views_count,
      status: p.status,
    }));

  return {
    totalProperties,
    publishedProperties,
    availableProperties,
    reservedProperties,
    soldProperties,
    totalLeads: filteredLeads.length,
    newEnquiries,
    pendingFollowUps,
    upcomingSiteVisits,
    pendingOwnerSubmissions,
    conversionRate,
    enquiriesBySource,
    leadsByStage,
    mostViewedProperties,
    recentActivities: db.lead_activities.slice(0, 8),
    recentAuditLogs: db.audit_logs.slice(0, 8),
  };
}

async function appendAudit(
  db: DemoDatabaseShape,
  actor: SessionUser,
  action: string,
  entityType: string,
  entityId: string | null,
  details: string
): Promise<void> {
  db.audit_logs.unshift({
    id: `aud-${crypto.randomUUID().slice(0, 8)}`,
    actor_id: actor.id,
    actor_email: actor.email,
    actor_role: actor.role,
    action,
    entity_type: entityType,
    entity_id: entityId,
    details,
    created_at: new Date().toISOString(),
  });
}

async function recordAuditLog(
  actor: SessionUser,
  action: string,
  entityType: string,
  entityId: string | null,
  details: string
): Promise<void> {
  if (isSupabaseConfigured()) {
    const sb = createSupabaseServiceClient();
    if (sb) {
      await sb.from("audit_logs").insert({
        actor_email: actor.email,
        actor_role: actor.role,
        action,
        entity_type: entityType,
        entity_id: entityId,
        details,
      });
      return;
    }
  }
  const db = ensureDemoStore();
  await appendAudit(db, actor, action, entityType, entityId, details);
  writeDemoStore(db);
}
