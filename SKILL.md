---
name: designer-app-ui
description: >-
  Design and build designer-grade interactive mobile App UIs (single-screen or linked
  4-screen 390x844 iOS prototypes) with strict anti-AI-slop visual guardrails, studio
  3D transparent WebP hero assets, ruthless layout subtraction, tactile physics, shared
  multi-screen state buses, and mandatory headless visual self-audit. Use when the user
  asks to design, build, polish, or critique a mobile App UI, interactive iOS prototype,
  multi-screen linked app showcase, or remove "AI look" from generated app interfaces.
---

# Designer-Grade Mobile App UI

Build interactive mobile App UIs (`390×844` iOS viewport, single-screen or linked 4-screen systems) that look and feel like handcrafted studio products rather than generic AI templates.

Methodology distilled from real multi-screen design-engineering iterations (originally shared by `@VaneAILab` for Gemini 4 Neon & `dinggao.design`) and packaged as a repeatable agent workflow.

## Core Principles

1. **Blacklist > Adjectives**: Never steer aesthetics with vague words ("high-end", "clean", "sleek", "premium"). Enforce a hard visual blacklist and anchor the palette in real design movements (Apple HIG Gallery White, Dieter Rams / Braun / Teenage Engineering OLED Dark, etc.).
2. **Real 3D Assets > Code-Drawn Fakes**: Never hard-draw realistic physical hero subjects (coins, vinyl discs, hardware knobs, album covers) with crude CSS gradients, SVG, or Canvas 2D. Generate `#FFFFFF` shadowless studio 3D renders, cut them out into lightweight true-alpha WebP (`10–30 KB`), and animate them at 60fps.
3. **1 Hero + 1 Interactive Zone**: Every screen gets at most **1 sculptural visual hero** and **1 core interactive zone**, with `>= 35%` whitespace. Cut competing widgets ruthlessly.
4. **Dedicated Micro-Text Purge**: After the first working draft, execute an explicit pass to strip all fabricated "fake-pro" metadata labels, technical telemetry strings, catalog IDs, and text overlaid on imagery.
5. **Tactile Physics + Linked State Bus**: Reject static mockups and lazy `scale(0.95)` hovers. Build real inertia, continuous dragging, and a shared state bus so manipulating one screen updates sibling screens in real time.
6. **Visual Self-Audit Before Delivery**: Never ship unseen HTML. Render `390×844 @2x` screenshots in a headless browser, check for zero silent JS errors, visually inspect every PNG yourself, and fix every defect before presenting results.

---

## Step-by-Step Workflow

### Phase 1 — Define Design Tokens & Hard Blacklist

Before writing any UI code, lock the visual system using [references/visual-blacklist-and-styles.md](./references/visual-blacklist-and-styles.md):

1. Pick **one real design movement** (e.g., Apple Gallery White `#FFFFFF / #F5F5F7 / #111111` or Braun/Dieter Rams OLED Dark `#08080A / #121215 / #FF5500`).
2. Lock a **strict 4-step token system**:
   - `Canvas` (page background)
   - `Surface` (elevated surface, separated by `1px` hairline borders — never heavy drop-shadow stacks)
   - `Ink` (`100%` primary text, `55%` secondary text — never washed-out low-contrast body copy)
   - `Accent` (**at most 1 restrained accent color**, used strictly for primary CTAs and physical status indicators)
3. Enforce the **Hard Visual Blacklist** throughout every iteration:
   - NO purple / blue-purple gradients, neon outer glows, ambient light blobs, or floating CSS glow orbs.
   - NO black-gold / beige-gold "VIP luxury" palettes or black-background yellow-text buttons.
   - NO decorative concentric rings, faint filler grids, or card-inside-card nesting.
   - NO crude CSS/SVG/Canvas drawings pretending to be photorealistic objects or album artwork.

### Phase 2 — Prepare Physical 3D & Photographic Assets (When Needed)

When a screen features a physical hero object (e.g., metallic coin, vinyl LP, hardware device, product) or rich content imagery (album covers, editorial cards):

1. Follow [references/3d-asset-and-cutout-workflow.md](./references/3d-asset-and-cutout-workflow.md) to generate studio 3D renders on pure shadowless `#FFFFFF` (zero text, zero floor shadow) or cohesive art-photography covers (zero text overlay).
2. Convert pure-white-background renders into tiny true-alpha **RGBA WebP** assets using the bundled zero-dependency Node + ffmpeg script:
   ```bash
   # General 3D hero object (flood-fill white removal + largest-component speck cleanup)
   node scripts/cutout-white-bg.mjs input-coin.png output-coin.webp --size 512

   # Rotating disc / vinyl LP (pixel-accurate centroid centering + optional spindle hole)
   node scripts/cutout-white-bg.mjs input-vinyl.png output-vinyl.webp --circular --center-hole-ratio 0.032 --size 512
   ```
3. Verify the output WebP visually (confirm clean alpha transparency, zero white fringe, centered rotation axis, target file size ~`10–35 KB`).

### Phase 3 — Compose `390×844` Spatial Layout & Single-File HTML

Build each screen for logical viewport `390×844` (self-contained HTML, zero external CDN dependencies unless explicitly requested):

- **Typography**: `SF Pro Display` / `-apple-system` / `Inter` system stack; enforce `font-variant-numeric: tabular-nums` on every number, balance, timer, and percentage.
- **Spatial Grid**: Preserve `52px` top iOS status bar safe area, `22–26px` horizontal margins, and generous bottom Home Indicator clearance (`>= 34px`).
- **Composition Iron Rule**: Strictly **1 visual hero + 1 core interactive area** per screen; `>= 35%` open whitespace. If a screen feels crowded (e.g., transaction rows fighting a 3D hero and balance), cut the list and replace it with a minimal scrubbable interaction tied to the hero.
- **Scope Isolation (Multi-Screen Critical Rule)**: When building multiple screens (e.g., a 4-screen showcase), wrap **every screen's script inside its own IIFE** (`(() => { ... })()`) or module scope so top-level `const` declarations never collide and silently blank out sibling screens.

### Phase 4 — Run the Dedicated "Micro-Text Purge" Pass

Before adding polish or declaring the UI done, do a focused deletion pass over the DOM:

- Delete invented hardware/pro telemetry labels (`24-BIT / 96KHZ`, `OUTPUT BUS`, `SIDE A-1 · 180G`, `MASTER GAIN`, `KL-001`, `CATALOG INDEX / TIME`).
- Delete decorative uppercase English sub-labels and redundant card subtitles.
- Remove **all** text overlaid on album covers, thumbnails, or photography.

### Phase 5 — Engineer Tactile Physics & Multi-Screen State Bus

Follow [references/multi-screen-physics-bus.md](./references/multi-screen-physics-bus.md) to make every screen feel like real software/hardware:

- Implement all **3 core states**: `Default`, `Active` (press/drag with damping or angular momentum), and `Selected / Empty`.
- Use restrained deceleration easing `cubic-bezier(0.22, 1, 0.36, 1)` for UI transitions; avoid linear snaps or cartoony rubber bounce.
- Give hero interactions generous physical amplitude and variety (e.g., flickable angular momentum, multi-tap gesture cycling, rotary scratching, hinged tonearm toggle, continuous fader/knob dragging).
- For multi-screen kits (e.g., 4 linked phones side-by-side), connect all screens through a **single shared state bus** (`window.__APP_BUS__` / `BroadcastChannel`) so an action on Screen 01 immediately updates meters, balances, counters, and active states on Screens 02–04.

### Phase 6 — Mandatory Headless Visual Self-Audit Loop

Never deliver UI code without rendering and inspecting it yourself. Follow [references/visual-self-audit.md](./references/visual-self-audit.md):

1. Render exact `390×844 @2x` PNG screenshots and check for silent runtime errors using the bundled zero-dependency Chrome/Edge CDP script:
   ```bash
   node scripts/render-audit.mjs path/to/screen-01.html --out-dir ./audit-out
   # Or audit multiple screens in isolated browser tabs:
   node scripts/render-audit.mjs screen-01.html screen-02.html screen-03.html screen-04.html --out-dir ./audit-out
   ```
2. Check the script's JSON report:
   - `runtimeExceptions` and `consoleErrors` MUST be `0`.
   - `brokenImages` MUST be `0`.
   - `horizontalOverflowPx` MUST be `0`.
3. **Visually read every generated PNG** (using `read_file` or an image viewer) and score all 5 checklist gates:
   - [ ] No more than 2 competing visual centers on the viewport.
   - [ ] No animated/positioned element overlaps the top status bar (`z-index` safe, no opaque white cutout rectangle), wraps awkwardly, or clips buttons.
   - [ ] Zero leftover gray micro-text clutter, cover text overlays, or blacklist colors.
   - [ ] All numbers align (`tabular-nums`) and primary/secondary ink contrast is crisp.
   - [ ] Primary interactive controls visibly change DOM/visual state (and sync across sibling screens when multi-screen).
4. If **any** gate fails, fix the code and re-run `scripts/render-audit.mjs` until every screen passes cleanly.

---

## Acting on Art Director Feedback

When iterating with a user who gives blunt visual critiques ("this looks too AI", "too crowded", "replace with a 3D coin", "make the motion bigger"):

- Treat short, blunt critiques as high-signal direction; pinpoint the exact screen and element instead of making timid global tweaks.
- Be willing to throw away a weak layout or palette and switch cleanly to a verified preset from [references/visual-blacklist-and-styles.md](./references/visual-blacklist-and-styles.md).
- For generating a standalone prompt for another model or user, use the copy-paste templates in [references/prompt-template.md](./references/prompt-template.md).

## Reference Index

- [references/visual-blacklist-and-styles.md](./references/visual-blacklist-and-styles.md) — Hard visual blacklist, 4-step token architecture, and 4 production-proven style presets.
- [references/3d-asset-and-cutout-workflow.md](./references/3d-asset-and-cutout-workflow.md) — Studio `#FFFFFF` 3D prompt recipes, ECM art-photo cover rules, and WebP cutout parameters.
- [references/multi-screen-physics-bus.md](./references/multi-screen-physics-bus.md) — Tactile physics patterns, 4-screen linked state bus architecture, and IIFE isolation pattern.
- [references/visual-self-audit.md](./references/visual-self-audit.md) — Headless `390×844 @2x` audit procedure, bug postmortems, and delivery checklist.
- [references/prompt-template.md](./references/prompt-template.md) — Ready-to-use Chinese & English Design Engineer prompt templates and Art Director critique patterns.
