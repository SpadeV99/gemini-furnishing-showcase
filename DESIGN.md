# Gemini Furnishing — Brand & Showcase Website Design System (`DESIGN.md`)

> Official visual identity, typography, color tokens, and UI invariants extracted from the Furnishing Central ERP (`[data-brand^="gemini"]`) for the **Gemini Furnishing Showcase Website**.

---

## 1. Visual Identity & Brand Positioning
- **Brand Name:** Gemini Furnishing
- **Aesthetic Direction:** **Architectural Luxury / Warm Industrial** — crisp matte black (`#121212`), warm parchment ivory (`#FAF8F4`), recessed warm sand (`#F0EBDF`), hairline borders (`#E3DDCC`), and signature **Gemini Gold / Amber** (`#F2A71B`) accents.
- **Logo Asset:** `public/gemini-logo.jpg` (dark circular emblem `#191B20` framed by a `#F59E0B` gold ring).
- **Core Product Lines (Strict Domain Invariant):**
  - PVC Ceiling Panels & Spandrels (3-in-1, 2-in-1, Ceiling Boards)
  - Fluted Wall Panels (Quadro) & High-Gloss UV Marble Boards
  - Metal Framing Systems (Metal Furrings, Carrying Channels, Wall Angles)
  - Installation Accessories (W-Clips, Self-Drilling Screws, Blind Rivets, L-Corners, J-Moldings, Joint Trims) & Architectural Finishings
  - **NO raw timber / woodworking / carpentry shop imagery.** Any furniture shown is 100% finished architectural distribution goods.

---

## 2. Exact Color Tokens (`:root`)
```css
:root {
  /* Typography */
  --font-display: 'Oswald', sans-serif;
  --font-script: 'Pacifico', cursive;
  --font-sans: 'Inter', sans-serif;
  --font-mono: 'IBM Plex Mono', monospace;

  /* Core Surfaces & Ink */
  --ink: #121212;          /* Primary dark: hero bands, headings, primary buttons */
  --ink-soft: #2B2B29;     /* Secondary dark surfaces & charcoal cards */
  --hq-ink: #191B20;       /* Deep dark badge / footer / console surface */
  --text: #201D18;         /* Primary body copy on light surfaces */
  --stone: #8A8578;        /* Muted captions, eyebrows, metadata labels */
  --ivory: #FAF8F4;        /* Main page canvas */
  --ivory-deep: #F0EBDF;   /* Cards, recessed strips, alternating table/grid bands */
  --line: #E3DDCC;         /* Hairline borders & section dividers */

  /* Signature Gemini Accents */
  --brass: #F2A71B;        /* Signature Gemini Gold (CTAs, highlights, active indicators) */
  --brass-deep: #C77E0A;   /* Hover / pressed gold state */
  --brass-light: rgba(242, 167, 27, 0.14); /* Subtle gold tint for badges & callouts */

  /* Semantic Status Colors */
  --moss: #14B8A6;         /* Clean teal — In-Stock / Verified / Available */
  --wine: #B23A2E;         /* Brick crimson — Promo / Limited / Alert */

  /* Geometry */
  --radius: 4px;           /* Crisp architectural corners (avoid overly bubbly pill cards) */
}
```

---

## 3. Typography System (Google Fonts)
Load via Google Fonts or `next/font/google`:
- **`Oswald`** (`500`, `600`, `700`) — Architectural Display Headings
- **`Pacifico`** (`400`) — Signature *"Gemini"* Brand Script Wordmark
- **`Inter`** (`400`, `500`, `600`, `700`) — Clean Editorial Body & UI Controls
- **`IBM Plex Mono`** (`400`, `500`, `600`) — Dimensions, SKUs, Pricing, Technical Specs

### Typography Usage Rules
- **Brand Wordmark (`.brand-script`):** `font-family: 'Pacifico', cursive; text-transform: none; letter-spacing: normal;` — used exclusively for the *"Gemini"* script mark in navbar/footer.
- **Section & Hero Titles (`.serif` / Display):** `font-family: 'Oswald', sans-serif; text-transform: uppercase; letter-spacing: 0.02em; line-height: 1.05;` — emphasize key words using `<em>` or `<span>` colored in `var(--brass)` (`#F2A71B`) with `font-style: normal`.
- **Eyebrow Labels (`.tracked`):** `font-size: 11px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: var(--stone);`.
- **Body Copy:** `'Inter', sans-serif; color: var(--text); -webkit-font-smoothing: antialiased;`.
- **Technical Specs / Dimensions / Prices (`.mono`):** `'IBM Plex Mono', monospace; letter-spacing: 0.02em;` (e.g., `2.90m × 160mm × 24mm`, `₱190.00 / pc`).

---

## 4. Layout & Component Invariants
- **Page Rhythm:** Alternate warm `--ivory` (`#FAF8F4`) and `--ivory-deep` (`#F0EBDF`) sections separated by crisp `1px solid var(--line)` borders, anchored by high-contrast matte black (`#121212` / `#191B20`) Hero and Footer bands with `--brass` (`#F2A71B`) gold highlights.
- **Buttons:**
  - **Primary (Light BG):** `background: var(--ink); color: var(--ivory); border-radius: var(--radius);` (hover lifts subtly or shifts accent to `--brass`).
  - **Primary CTA (Dark BG):** `background: var(--brass); color: var(--ink); font-weight: 700;` (hover `--brass-deep`).
  - **Secondary:** `background: var(--ivory-deep); color: var(--ink); border: 1px solid var(--line);`.
  - **Outline:** `background: transparent; color: var(--ink); border: 1px solid var(--line);`.
- **Cards & Product Tiles:** Sharp `4px` radius, `1px solid var(--line)`, `--ivory` or `--ivory-deep` background, subtle hairline top/left `--brass` accent on featured packages, monospace dimension/price strip at the bottom.
- **Icons:** Use **`lucide-react`** SVG icons strictly — **NEVER use raw text emojis** in UI chrome, buttons, or headings.
- **Responsive & Mobile Invariants:**
  - `html, body { overflow-x: hidden; max-width: 100vw; }`
  - Never apply `transform`, `filter`, or `perspective` on `<body>` or root wrappers (preserves `position: fixed` navbars/drawers).
  - Horizontal filter strips must include `min-width: 0; max-width: 100%; overflow-x: auto;`.

---

## 5. Showcase Website Section Blueprint
1. **Dark Architectural Hero (`#121212`):** Full-bleed PVC ceiling / fluted wall showcase visual, `Oswald` uppercase headline with `#F2A71B` gold accent, eyebrow tag, and dual CTAs (*Explore Catalog* + *Request Free Estimate*).
2. **Core Installation Packages (6 Official Packages):**
   - PVC Ceiling — Plain Design, Drop Design, Cove Design (with Strip Lights)
   - Wall Installation — Fluted Panel (Quadro), UV Marble Boards, Combined UV + Fluted Accent Wall
3. **Interactive Product & Spec Catalog:** Filterable by category with monospace dimensions, finish swatches, and in-stock teal (`#14B8A6`) indicators.
4. **Before / After & Project Gallery:** Real architectural installations in warm ivory frames with `1px solid #E3DDCC` borders.
5. **Showroom & Warehouse Contact Footer (`#191B20`):** Branch locations, inquiry CTA, and `Pacifico` *"Gemini Furnishing"* wordmark.
