---
name: designer-app-ui
description: >-
  Design and engineer studio-grade visual interfaces and motion pieces across multiple
  surfaces — mobile App UIs (390x844 single & linked 4-screen prototypes), desktop web
  apps/landing pages (1440x900), product launch videos/motion graphics (1920x1080 &
  1080x1920), and editorial decks/cards (3:4) — with strict anti-AI-slop visual guardrails,
  studio 3D transparent WebP hero assets, ruthless subtraction, tactile/deterministic
  physics, and mandatory headless visual self-audit. Use whenever designing, building,
  polishing, or auditing App UIs, web interfaces, HTML motion videos, visual prototypes,
  or stripping generic "AI look" from any visual deliverable.
---

# Designer-Grade Visual & Motion Engineering

Build visual interfaces and motion deliverables that look like handcrafted studio design engineering (Apple HIG, Dieter Rams / Braun, Teenage Engineering, Kinfolk/ECM editorial) rather than generic AI templates.

Originally distilled from **不叫韦恩 (`@VaneAILab`)**'s mobile App UI methodology ([original X Article](https://x.com/VaneAILab/status/2130953227210572166) · [dinggao.design](https://dinggao.design/library?category=app)) and evolved in **v1.1** into a **multi-surface visual craft system** covering mobile apps, web/dashboards, deterministic launch videos/motion, and editorial cards.

## Supported Surfaces & Audit Presets

Pick the target surface first and consult [references/multi-surface-adaptation.md](./references/multi-surface-adaptation.md):

- **Mobile App UI** (`--preset mobile` → `390×844 @2x`): Single-screen or linked 4-screen interactive iOS prototypes.
- **Desktop Web / Dashboard / Landing** (`--preset desktop` → `1440×900 @1x`): Product sites, tools, and interactive canvases.
- **Product Launch Video / Motion** (`--preset video-16x9` → `1920×1080 @1x`, `--preset video-9x16` → `1080×1920 @1x`): Deterministic `window.renderAt(t)` HTML/SVG/3D-WebP compositions audited frame-by-frame via `--at-times`.
- **Editorial Slides / Social Cards** (`--preset card-3x4` → `1080×1440 @1x`): Knowledge cards, covers, and chart frames.

## Core Principles (Surface-Agnostic)

1. **Blacklist > Adjectives**: Never steer aesthetics with vague words ("high-end", "clean", "sleek", "premium"). Enforce a hard visual blacklist and anchor the palette in named real-world design movements.
2. **Real 3D & Photographic Assets > Code-Drawn Fakes**: Never hard-draw complex realistic physical subjects (coins, vinyl discs, ceramic hardware, lamps, album/origin covers) with crude CSS gradients, SVG, or Canvas 2D. Generate `#FFFFFF` shadowless studio 3D renders, cut them out into lightweight true-alpha WebP (`10–35 KB`), and animate them at 60fps; pair with unified art photography carrying **zero text overlay**.
3. **1 Visual Hero + 1 Core Zone**: Keep whitespace `>= 35%` (`>= 40%` for video frames). Every screen or shot carries at most **1 sculptural visual hero** and **1 core interactive or narrative zone**. Cut competing blocks ruthlessly.
4. **Dedicated Micro-Text Purge**: After the first working draft, execute an explicit deletion pass to strip all fabricated "fake-pro" telemetry labels (`24-BIT / 96KHZ`, `KL-001`, `MASTER GAIN`), meaningless badges, and text overlaid on imagery.
5. **Physical Motion & Clean Architecture**: Reject lazy `opacity`/`scale(0.95)` placeholders and robotic linear motion. Use restrained deceleration (`cubic-bezier(0.22, 1, 0.36, 1)`), real angular/spring momentum for interactive UIs, deterministic `window.renderAt(t)` evaluation for motion videos, shared state buses for multi-screen prototypes, and strict **IIFE isolation** (`(() => { ... })()`) per screen.
6. **Mandatory Visual Self-Audit Before Delivery**: Never ship unseen visuals. Render screenshots (or video keyframes) in a headless browser, verify zero runtime/console errors, **visually inspect every PNG yourself**, and fix every defect before presenting results.

---

## Step-by-Step Workflow

### Phase 1 — Lock Surface, Design Movement & Hard Blacklist

Consult [references/visual-blacklist-and-styles.md](./references/visual-blacklist-and-styles.md) and [references/multi-surface-adaptation.md](./references/multi-surface-adaptation.md):

1. Pick **one real design movement** (e.g., Apple Gallery White `#FFFFFF / #F5F5F7 / #111111`, Braun/Dieter Rams OLED Dark `#08080A / #121215 / #FF5500`, or Atmospheric Daylight Minimal).
2. Lock a **strict 4-step token system**: `Canvas`, `Surface` (`1px` hairline border, never heavy shadow stacks), `Ink` (`100%` primary / `55%` secondary), and strictly **1 restrained Accent color**.
3. Enforce the **Hard Visual Blacklist**: NO purple/blue-purple gradients, neon outer glows, CSS glow spheres, black-gold/VIP luxury themes, black-bg yellow-text buttons, concentric decorative rings, or nested cards.

### Phase 2 — Prepare Studio 3D WebP & Photographic Assets (When Needed)

Follow [references/3d-asset-and-cutout-workflow.md](./references/3d-asset-and-cutout-workflow.md):

1. Generate studio-lit 3D physical renders on **pure shadowless `#FFFFFF`** (zero text, zero floor shadow) or cohesive art photography (zero text overlay).
2. Cut out pure-white renders into tiny true-alpha **RGBA WebP** (`10–35 KB`) via the bundled zero-dependency Node + `ffmpeg` script:
   ```bash
   # General 3D hero object
   node scripts/cutout-white-bg.mjs input-object.png output-object.webp --size 540

   # Circular rotating object (pixel-accurate centroid centering + optional spindle hole)
   node scripts/cutout-white-bg.mjs input-disc.png output-disc.webp --circular --center-hole-ratio 0.032 --size 540
   ```

### Phase 3 — Compose Spatial Layout & Clean Engineering

- **Typography**: `SF Pro Display` / `-apple-system` / `Inter` system stack; enforce `font-variant-numeric: tabular-nums` on every number, counter, currency, timer, and chart axis.
- **Safe Areas**:
  - Mobile (`390×844`): `52px` top iOS status bar (`z-index` above heroes), `22–26px` horizontal padding, bottom Home Indicator clearance.
  - Video (`1920×1080` / `1080×1920`): generous outer broadcast safe margins (`>= 80px` desktop, platform-safe top/bottom bands on vertical).
- **Scope Isolation**: Wrap every screen's or module's `<script>` in its own IIFE `(() => { ... })()`.

### Phase 4 — Run the Dedicated "Micro-Text Purge" Pass

Before finalizing, audit the DOM and strip:
- Fabricated technical/hardware filler tags (`24-BIT / 96KHZ`, `OUTPUT BUS`, `KL-001`, `SYS-OK`).
- Redundant section eyebrows and filler English subtitles.
- **All** text overlaid on photography or album/product artwork.

### Phase 5 — Engineer Tactile / Deterministic Motion & Multi-Screen Sync

Follow [references/multi-screen-physics-bus.md](./references/multi-screen-physics-bus.md):
- **Interactive UIs**: Implement `Default`, `Active` (drag/press damping or angular momentum), and `Selected / Empty / Off` states with `cubic-bezier(0.22, 1, 0.36, 1)`. For multi-screen kits, connect screens through a hybrid `parent.postMessage` + `BroadcastChannel` state bus so live sync works over both `file:///` and `http://`.
- **Videos / Motion Compositions**: Expose a deterministic `window.renderAt(tSec)` evaluator driven by explicit phase tables (anticipation → launch → settle, staggered secondary elements) so every frame renders identically regardless of capture speed.

### Phase 6 — Mandatory Headless Visual Self-Audit Loop

Follow [references/visual-self-audit.md](./references/visual-self-audit.md) using the bundled zero-dependency Chrome/Edge CDP script:

```bash
# Mobile App UI (390x844 @2x + interactive click check)
node scripts/render-audit.mjs screen-01.html --preset mobile --click "[data-action='toggle']" --out-dir ./audit-out --strict

# Desktop Web / Gallery (1440x900 @1x)
node scripts/render-audit.mjs index.html --preset desktop --out-dir ./audit-out --strict

# Deterministic Video / Motion Composition Keyframes (1920x1080 @1x at chosen timestamps)
node scripts/render-audit.mjs video.html --preset video-16x9 --at-times 1.5,8,16,26,38,46 --out-dir ./audit-frames --strict
```

1. Verify `runtimeExceptions === 0`, `consoleErrors === 0`, `brokenImages === 0`, and `horizontalOverflowPx === 0`.
2. **Visually read EVERY rendered PNG** (via `read_file`) and check all 5 gates: focal clarity, zero overlap/clipping/white-halo, zero AI-slop/micro-text, crisp contrast & `tabular-nums`, and real interactive/motion state transitions.
3. Fix any defect immediately and re-render until every frame passes.

---

## Reference Index

- [references/multi-surface-adaptation.md](./references/multi-surface-adaptation.md) — Adapting the 6 rules across Mobile App, Desktop Web, 16:9 & 9:16 Launch Videos, and Editorial Cards.
- [references/visual-blacklist-and-styles.md](./references/visual-blacklist-and-styles.md) — Hard visual blacklist, 4-step token architecture, and 4 production-proven movement presets.
- [references/3d-asset-and-cutout-workflow.md](./references/3d-asset-and-cutout-workflow.md) — Studio `#FFFFFF` 3D prompt recipes, ECM art-photography rules, and WebP cutout parameters.
- [references/multi-screen-physics-bus.md](./references/multi-screen-physics-bus.md) — Tactile physics patterns, hybrid `file:///` + `BroadcastChannel` 4-screen state bus, and IIFE isolation.
- [references/visual-self-audit.md](./references/visual-self-audit.md) — Headless audit procedure, real bug postmortems, and 5-gate checklist.
- [references/prompt-template.md](./references/prompt-template.md) — Copy-paste CN/EN Design Engineer prompt templates and Art Director critique playbook.
