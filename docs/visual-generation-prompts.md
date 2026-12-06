# Architectural Visual Asset Generation Prompts — AK Groups & Finance

All visual assets below are documented with generation specifications and asset integrity safeguards.
AI-generated assets must always be labeled **Illustrative Architectural Visual** when shown in property contexts, and real customer listings must use genuine site photographs.

---

## IMAGE 01 — Hero architecture

> Ultra-photorealistic cinematic architectural photograph of a contemporary premium Indian residential development, modern concrete and natural stone exterior, generous balconies, realistic glass reflections, elegant landscaped gardens, soft golden-hour sunlight, natural atmospheric depth, professional architectural photography, wide-angle 24mm lens, balanced composition, negative space for website headline, sophisticated warm color grading, 16:9, 4K, no text, no logos, no watermark.

- **Saved Local Asset**: `public/images/hero-architecture.webp` + `public/images/hero-poster.webp`

## IMAGE 02 — Premium apartment exterior

> Professional architectural editorial photograph of a contemporary apartment building in coastal Andhra Pradesh, realistic residential surroundings, carefully designed facade, natural tropical vegetation, soft morning light, realistic construction materials, premium composition, no exaggerated luxury, 4:5 (generated at 3:4 portrait aspect ratio).

- **Saved Local Asset**: `public/images/apartment-exterior.webp`

## IMAGE 03 — Modern living room

> Photorealistic Indian contemporary residential living room, elegant neutral furnishings, warm wooden textures, subtle stone surfaces, large windows, natural daylight, realistic dimensions, premium architectural interior photography, eye-level wide-angle composition, 16:9.

- **Saved Local Asset**: `public/images/living-room.webp`

## IMAGE 04 — Independent villa

> Contemporary independent Indian villa with realistic architectural proportions, warm exterior lighting, elegant driveway, natural landscaping, textured concrete, natural wood and glass, cinematic three-quarter view, blue-hour photography, 16:9.

- **Saved Local Asset**: `public/images/independent-villa.webp`

## IMAGE 05 — Residential open plots

> Photorealistic aerial architectural visualization of an illustrative residential plotted development, clearly defined land parcels, internal roads, realistic vegetation and surrounding geography, professional drone photography composition, natural daylight, 16:9.

- **Saved Local Asset**: `public/images/open-plots-aerial.webp`
- **Usage Note**: Conceptual visualization only. Do not present as an actual live plotted layout without genuine site photography.

## IMAGE 06 — Commercial property

> Contemporary commercial building with elegant glass and stone facade, functional entrance, realistic street context, professional architectural photography, natural lighting, premium editorial composition, 16:9.

- **Saved Local Asset**: `public/images/commercial-property.webp`

## IMAGE 07 — Contemporary kitchen & dining interior

> Photorealistic interior architectural photograph of a contemporary Indian modular kitchen and dining space with matte forest-green and fluted walnut cabinetry, honed quartz countertops, brushed brass accents, and natural daylight from adjacent terrace windows, 16:9.

- **Saved Local Asset**: `public/images/kitchen-dining.webp`

## IMAGE 08 — Visakhapatnam coastal residential corridor

> Photorealistic architectural photograph of a calm contemporary coastal residential avenue and NH-16 corridor overlooking green hills and Bay of Bengal horizon at golden hour, 16:9.

- **Saved Local Assets**: `public/images/coastal-neighborhood.webp`, `public/images/corridor-aerial.webp`

---

## VIDEO 01 — Cinematic hero background

> Create a 10-second cinematic architectural video. Begin with a smooth elevated wide-angle view of a modern residential development. Execute a slow stabilized forward drone movement, revealing the building facade and landscaped surroundings. Natural golden-hour light, realistic shadows, subtle vegetation movement, controlled highlights, premium architectural color grading. No dialogue, text or watermark. Maintain a consistent architectural structure throughout.

- **Generated Local Asset**: `public/videos/hero-architectural-drone.mp4` (1280×720, H.264 `yuv420p`, `+faststart`, muted slow push across hero architecture and coastal neighborhood).

## VIDEO 02 — Interior walkthrough

> Create a continuous stabilized camera walkthrough through a contemporary residential living room, gradually revealing the dining area, kitchen and balcony. Natural lighting, realistic movement, elegant architectural cinematography. Preserve consistent room dimensions, furniture placement and structural details.

- **Prompt Status**: Ready for dedicated video generation model (Veo / Gemini Omni 1.2 Flash) when video generation credentials are attached.

## VIDEO 03 — Architectural scroll sequence

> Create a slow continuous architectural camera movement using a consistent starting and ending frame. Begin with a three-quarter exterior view of a modern building and gradually reveal additional architectural details through a controlled camera orbit. Maintain exact building geometry and materials. No sudden cuts, morphing, unrealistic structural transformations or camera shake. Extract optimized sequential frames for a GSAP-driven canvas animation.

- **Generated Local Asset Sequence**: `public/scroll-sequences/bayview-showcase/frame-001.webp` through `frame-048.webp` (48 sequential 1200×675 WebP frames synchronized with GSAP ScrollTrigger canvas).
