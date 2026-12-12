# Visual Blacklist, Design Tokens & Style Presets

## 1. Why Adjectives Fail

Prompts like "premium", "minimalist", "sleek", "high-end fintech", or "cool sci-fi" push LLMs toward the lowest-common-denominator visual average of web templates:
- "Fintech luxury" collapses into black-gold gradients, warm beige VIP cards, and yellow CTA buttons.
- "Modern AI app" collapses into navy-to-purple gradients, glowing neon borders, floating CSS orbs, and nested cards.

Replace adjectives with **(a) a Hard Visual Blacklist**, **(b) a strict 4-step token system**, and **(c) named real-world design movements**.

---

## 2. Hard Visual Blacklist (Non-Negotiable Red Lines)

Reject and strip any of the following on sight:

- **Forbidden Colors & Glows**
  - Purple, indigo, or blue-purple gradients
  - Neon outer glows (`box-shadow` halos), radial ambient background light blobs, or CSS-drawn glowing spheres
  - Black-gold / champagne / beige-gold "VIP luxury" palettes
  - Black-background + yellow-text buttons
- **Forbidden Structural Noise**
  - Concentric decorative rings behind focal objects
  - Faint filler coordinate grids or HUD reticles that serve no interactive function
  - Card-inside-card nesting (two or more stacked container borders around a single metric)
  - Heavy muddy drop shadows used instead of crisp surface separation
- **Forbidden Fake-Realism**
  - Complex 3D objects (coins, vinyl discs, hardware knobs, watches, bottles) approximated with stacked CSS radial gradients or crude SVG shapes
  - Geometric placeholder squares/circles pretending to be album artwork or product photography

---

## 3. Strict 4-Step Color Token Hierarchy

Every App UI must stay within 4 restrained token tiers:

| Tier | Role | Rule |
| :--- | :--- | :--- |
| **Canvas** | Base screen background | Pure gallery white (`#FFFFFF`), soft studio gray (`#F7F7F9`), or true OLED black (`#08080A`). |
| **Surface** | Cards, sheets, controls | Subtle 1-step shift (`#F5F5F7` on light, `#121215` on dark) separated by a `1px` hairline border (`rgba(0,0,0,0.06)` or `rgba(255,255,255,0.08)`). |
| **Ink** | Typography & icons | Primary ink at `100%` contrast (`#111111` or `#F5F5F7`); secondary ink at `~55%` contrast. Never render body copy as low-contrast washed-out gray. |
| **Accent** | Core action & hardware state | Strictly **1 restrained accent color** globally. Reserve it for the primary CTA and physical indicator points (active LED dot, tonearm light, progress arc, active scrub point). |

---

## 4. Production-Proven Movement Presets

Instead of inventing vibes from scratch, anchor the design in a named industrial or editorial design reference:

### Preset A — Apple Gallery White (Fintech / Wealth / Utility)
- **Reference**: Apple HIG + Swiss gallery minimalism (proven on *Aurum* bullion banking kit)
- **Tokens**:
  - `--canvas: #FFFFFF`
  - `--surface: #F5F5F7`
  - `--hairline: rgba(17, 17, 17, 0.08)`
  - `--ink-1: #111111`
  - `--ink-2: rgba(17, 17, 17, 0.55)`
  - `--accent: #111111` (or a single crisp status tint like `#0A84FF` / metallic highlight from the 3D hero itself)
- **Hero Pairing**: Brushed titanium/gold 3D studio render on pure white, paired with a single scrubbable curve and large `tabular-nums` balance.

### Preset B — Dieter Rams / Braun / Teenage Engineering Dark (Audio / Hardware / Tools)
- **Reference**: Braun industrial design + Teenage Engineering tactile hardware (proven on *Klang* vinyl deck kit)
- **Tokens**:
  - `--canvas: #08080A`
  - `--surface: #121215`
  - `--surface-metal: linear-gradient(180deg, #1B1C20 0%, #111215 100%)`
  - `--hairline: rgba(255, 255, 255, 0.08)`
  - `--ink-1: #F4F4F6`
  - `--ink-2: rgba(244, 244, 246, 0.55)`
  - `--accent: #FF5500` (Braun international orange — strictly for LED indicators, fader centerlines, and active needle dot)
- **Hero Pairing**: 90° top-down 180g vinyl LP cutout spinning in a recessed brushed-metal platter + precision aluminum tonearm + photographic ECM-style album covers.

### Preset C — Atmospheric Daylight Flow (Focus / Wellness / Timer)
- **Reference**: Soft daylight optics + Dieter Rams legibility (proven on *Still* focus kit)
- **Tokens**:
  - `--canvas: #F6F8FB` with a single ultra-subtle vertical daylight tint (never neon or purple)
  - `--surface: rgba(255, 255, 255, 0.78)` with crisp `1px` edge
  - `--ink-1: #12151C`
  - `--ink-2: rgba(18, 21, 28, 0.55)`
  - `--accent: #2563EB` (single restrained cobalt point for active flow ring/dot)
- **Hero Pairing**: Oversized `tabular-nums` timer (`25:00`) or tactile score dial + single calm session control.

### Preset D — Editorial OLED Assistant (Voice / Notes / AI Agent)
- **Reference**: Monochrome hardware recorder + high-contrast editorial typography (proven on *Vela* dark assistant kit)
- **Tokens**:
  - `--canvas: #09090B`
  - `--surface: #141417`
  - `--hairline: rgba(255, 255, 255, 0.09)`
  - `--ink-1: #FAFAFA`
  - `--ink-2: rgba(250, 250, 250, 0.55)`
  - `--accent: #FF453A` (recording state dot only) or `#FFFFFF` high-contrast pill
- **Hero Pairing**: Live organic audio waveform + large legible live transcript + single press-and-hold tactile trigger.

---

## 5. Layout Subtraction & Typography Grid (`390×844`)

- **Viewport**: Logical `390px × 844px`.
- **Safe Areas**:
  - Top iOS status bar: `52px` (`9:41`, signal/Wi-Fi/battery crisp and unobtrusive; top navigation bar sits cleanly below with `z-index` higher than animated heroes).
  - Horizontal padding: `22px–26px`.
  - Bottom area: Floating tab bar or primary control with clear Home Indicator margin (`>= 34px`).
- **Typography**:
  - Font stack: `-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", system-ui, sans-serif`.
  - Mandatory `font-variant-numeric: tabular-nums` on every balance, timer, dB readout, counter, and timestamp so live updates never jitter horizontally.
- **Composition Iron Rule**:
  - **1 sculptural visual hero + 1 core interactive zone per screen.**
  - Whitespace `>= 35%` of total viewport area.
  - When tempted to add a third section (e.g., "Recent Transactions" under a hero coin + balance), delete it and fold temporal exploration into a single clean gesture (e.g., a scrubbable net-worth line that tilts the coin as you drag).
