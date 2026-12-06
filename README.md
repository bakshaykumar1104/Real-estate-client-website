# AK Groups & Finance — Visakhapatnam Real Estate Platform

A full-stack real estate consultancy, property discovery, bilingual customer experience, and administrative CRM platform built for **AK Groups & Finance** (`Visakhapatnam, Andhra Pradesh`).

---

## Key Features Implemented

### Public Real Estate Experience
- **13-Section Architectural Homepage**:
  - **Hero**: Crisp high-resolution architectural photography (`public/images/hero-architecture.webp`) with dark obsidian/forest gradient contrast and direct property search & visit actions.
  - **Intelligent Search**: Mode switcher (`Buy`, `Rent`, `New Projects`, `Plots`), structured multi-filter search, and zero-cost **Natural-Language Query Parser** (e.g., *"Show me 3 BHK flats under ₹60 lakh near Gajuwaka."*).
  - **Category & Featured Showcases**: Apartments, Villas, Independent Houses, Open Plots, Commercial Properties, and Residential Projects with live inventory counts.
  - **Architectural Walkthrough Gallery**: Fast 7-stage interactive architectural showcase (`Coastal Corridor`, `Exterior Elevation`, `Neighborhood & Arrival`, `Daylit Living Room`, `Modular Kitchen`, `Private Villa Courtyard`, `Twilight Showcase`) with instant image switching and zero scroll hijacking.
  - **Micro-Market Location Pages**: Dedicated SEO pages for `/properties/gajuwaka`, `/properties/sheela-nagar`, `/properties/lankelapalem`, `/properties/anakapalli`, `/properties/madhurawada`, and `/properties/visakhapatnam`.
  - **Interactive Home Loan EMI Calculator**: Standard reducing-balance formula with Recharts split chart, zero-interest safety, and loan coordination enquiry handoff.
  - **Property Explorer (`/properties`)**: URL-persisted filters, context-aware filter hiding (e.g., Open Plots hide bedroom/bathroom controls), grid/list/Leaflet map view switcher, mobile bottom-sheet filter drawer, and pagination.
  - **Property Detail Pages (`/property/[slug]`)**: Bento gallery + keyboard-accessible Lightbox, floor plans, specifications, approximate zone Leaflet maps, WhatsApp click-to-chat prefilled links, sticky enquiry/site-visit panel, and JSON-LD structured data.
  - **Comparison (`/compare`) & Favorites (`/favorites`)**: Guest persistence via `localStorage`, up to 4-property side-by-side difference highlighting, recently viewed history, and optional registered customer portal sync.
  - **Sell Your Property (`/sell-property`)**: Validated owner intake (`JPEG/PNG/WebP`, magic-byte & 5 MB checks) routed to an admin moderation queue (never auto-published).
  - **English & Telugu Language Toggle**: Persistent bilingual navigation, property copy, labels, and `Noto Sans Telugu` typography.

### Security, Privacy & Administration (`/admin`)
- **Strict Private Data Protection**: Properties marked *Price on Request* strip asking prices (`price_inr`, `price_per_sqft`) from public HTML, JSON-LD, RSC payloads, and `/api/properties`. Owner contacts, internal notes, private documents, and exact hidden coordinates are never leaked publicly.
- **Role-Based Access Control (RBAC)**: `super_admin`, `admin`, `sales_executive`, `content_manager`, and `customer`, enforced in `proxy.ts`, server components, API endpoints, and Supabase RLS migrations.
- **15-Module Admin Workspace**: Overview KPIs, Property CRUD & gallery reordering, Projects, Lead CRM (8 stages + notes + CSV export), Site Visits (List & Calendar + Confirm/Reschedule), Owner Submission moderation, Follow-up Tasks, Media Library, Blog editor, Analytics charts, Team management, Website Settings, and Audit Logs.

---

## Exact Commands to Install, Run, Test & Build

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment (Optional for Demonstration Mode)
Copy the template if configuring Supabase or analytics:
```bash
cp .env.example .env.local
```

> **Demonstration Mode Behavior:** When `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` are unset, the application automatically runs in a **clearly labeled Demonstration Mode** backed by a local file store (`.data/demo-store.json`) and local upload folder (`public/uploads/`). Enquiries and site visits are persisted locally for testing and **are not dispatched externally**.

### 3. Run Development Server
```bash
npm run dev
```
Open `http://localhost:3000`.

### 4. Run Automated Tests & Checks
```bash
# TypeScript type-check
npm run typecheck

# ESLint check
npm run lint

# Vitest unit & security tests
npm test

# Production build
npm run build

# Playwright end-to-end tests (requires Google Chrome & built app)
npm run test:e2e
```

### 5. Run Production Server Locally
```bash
npm run build
npm run start
```

---

## Supabase Database Setup Instructions

1. Create a Supabase project at `https://supabase.com`.
2. Execute the schema and RLS migrations in order inside the Supabase SQL Editor (or via Supabase CLI):
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_rls_policies.sql`
3. Optionally seed demonstration data using `supabase/seed.sql`.
4. Create a storage bucket (e.g., `property-media`) and configure public read rules for published assets / signed URLs for private documents.
5. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `AUTH_SECRET` in `.env.local` or Vercel Environment Variables.

---

## Required External Credentials & Configuration Checklist

| Credential / Config | Purpose | Required For |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project endpoint | Live cloud PostgreSQL & Auth |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public Supabase client key | Browser Auth & RLS reads |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only privileged key | Admin server operations |
| `AUTH_SECRET` | 32+ char HMAC signing secret | Signed HTTP-only sessions |
| `NEXT_PUBLIC_SITE_URL` | Canonical production domain | Sitemap, Open Graph, Share links |
| `NEXT_PUBLIC_META_PIXEL_ID` | Meta / Instagram Ads Pixel | Paid campaign conversion tracking (consent-gated) |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Google Analytics 4 | Traffic analytics (consent-gated) |

---

## Known Limitations & Items Requiring Real Business Data

1. **Demonstration Sample Inventory**: Included listings (`AKG-001` through `AKG-010`) and visuals are illustrative placeholders documented in `docs/asset-inventory.md`. Replace them via `/admin` with genuine property photos, verified floor plans, and confirmed measurements before launch.
2. **Registration & Social Links**: `RERA_REGISTRATION` is intentionally `null` and social URLs (`INSTAGRAM_URL`, `FACEBOOK_URL`, `YOUTUBE_URL`) are marked `"coming soon!"` until real credentials are supplied in Website Settings.
3. **Live Cloud Storage & Email/SMS Dispatch**: In Demonstration Mode, uploads save to local disk (`public/uploads/`) and enquiries save to `.data/demo-store.json`; configure Supabase and optional transactional email/SMS webhooks when moving to production.
4. **Supabase Live Execution Verification**: SQL migrations and RLS policies were authored and aligned with repository queries, while runtime automated testing executed against the local Demonstration Persistence engine because remote Supabase credentials were not configured in this environment.
