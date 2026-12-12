# Studio 3D Asset & True-Alpha WebP Cutout Workflow

The single biggest visual leap in AI-built App UIs comes from **stopping the model from hard-drawing physical heroes in CSS/SVG/Canvas** and instead using **studio 3D renders cut out into lightweight true-alpha WebP assets**.

---

## 1. Three-Step Asset Pipeline

### Step 1 — Generate Studio 3D Render on Pure Shadowless White (`#FFFFFF`)

Use an image generation model (e.g., Gemini image generation, GPT Image, Flux, Midjourney) with explicit studio constraints:
- **Mandatory Background**: Pure solid `#FFFFFF`, zero cast shadow, zero floor gradient, zero ambient fog.
- **Mandatory Cleanliness**: Zero text, zero watermarks, zero floating sparkles or extra props.
- **Controlled Camera Angle**: Match the exact UI motion plane (e.g., front-facing centered for a flipping coin; strict 90° orthographic top-down for a spinning vinyl disc).

#### Proven Studio Prompt Recipes

**A. Brushed Titanium / Gold Coin (Fintech Hero)**
> Studio product photography / Cinema4D Octane render of a single solid brushed titanium-gold minimalist bullion coin, centered front-on view, Apple keynote rim lighting, subtle machined chamfered edge and fine radial brushed metal texture, zero text, zero engravings, zero cast shadow, isolated on a completely pure flat white `#FFFFFF` background.

**B. 180g Vinyl LP Record (Audio Hardware Hero)**
> Strict 90-degree orthographic top-down studio product render of a single 180g matte-black vinyl LP record, centered, realistic diagonal specular reflection across micro-grooves, minimalist geometric center label in Braun international orange `#FF5500` and charcoal black, zero text, zero typography, zero cast shadow, isolated on a completely pure flat white `#FFFFFF` background.

---

### Step 2 — Convert White Background to True-Alpha WebP (`scripts/cutout-white-bg.mjs`)

Use the bundled zero-dependency Node.js + `ffmpeg` script to create ultra-lightweight (`10–35 KB`) RGBA WebP assets with clean anti-aliased edges and zero stray specks.

#### Standard 3D Object Cutout (Coin, Hardware, Product)
```bash
node scripts/cutout-white-bg.mjs raw-coin.png coin.webp --size 512 --threshold 244 --feather 18
```
What it does automatically:
1. Decodes input image via `ffmpeg` into raw RGBA pixels.
2. Runs **4-connected border flood-fill** from the image perimeter to remove only exterior `#FFFFFF` background (preserving bright metallic specular highlights *inside* the object!).
3. Runs **largest connected component** filtering to erase isolated dust/stray dark pixels outside the hero.
4. Applies smooth **edge alpha feathering & white-fringe despill** along the 2px boundary so the asset looks clean on both `#FFFFFF` and `#08080A` dark backgrounds.
5. Tight-crops to the object bounding box (with small safety margin), resizes to target dimension, and encodes via `ffmpeg` `libwebp` with true alpha (`yuva420p` lossy or `bgra` lossless).

#### Circular Rotating Object Cutout (Vinyl LP, Turntable Platter, Dial)
```bash
node scripts/cutout-white-bg.mjs raw-vinyl.png vinyl.webp --circular --center-hole-ratio 0.032 --size 512
```
Additional precision steps enabled by `--circular`:
1. Computes the **pixel-accurate bounding circle center `(cx, cy)` and radius `R`** from the foreground mask.
2. Re-centers the object onto a perfectly centered square canvas so CSS/RAF `rotate()` spins with **zero eccentricity / zero wobble**.
3. Optionally punches out a perfectly centered transparent spindle hole (`--center-hole-ratio 0.032` ≈ standard LP spindle proportion) with anti-aliased edge smoothing.

#### Target Size Benchmarks
- 3D brushed coin (`384–512px`): `~10–20 KB` WebP
- 512×512 centered 3D vinyl LP: `~20–35 KB` WebP

---

### Step 3 — Embed & Animate at 60fps in HTML

Once cut out into true-alpha WebP (or base64-inlined as `data:image/webp;base64,...` for single-file self-contained HTML):

- **Layer a dynamic CSS shadow beneath the transparent PNG/WebP**, never baked into the image:
  - As a coin flips or rises (`translateY(-40px)`), dynamically scale and soften the detached ground ellipse shadow (`scale(0.72)`, `opacity: 0.28`, `filter: blur(18px)`).
  - For a vinyl LP, seat the transparent WebP inside a CSS recessed anodized-metal platter trench with an inner ring highlight, then animate `transform: rotate(${angle}deg)` via `requestAnimationFrame` alongside an independent pivoted aluminum tonearm SVG/element.
- **Avoid Z-Index Clipping**: Keep the top status bar / nav header at a higher `z-index` (e.g., `z-index: 40`) than bouncing hero containers (`z-index: 10`), and verify in screenshots that no opaque white background rectangle ever appears.

---

## 2. Content Imagery & Cover Art Rules (ECM Records Standard)

When an App UI includes album covers, article thumbnails, or shelf cards, **never draw placeholder boxes with CSS circles/squares** next to a realistic 3D hero — the quality mismatch immediately breaks the illusion.

Instead:
1. Generate a coherent series of **art-photography covers** sharing a consistent tonal palette and lighting discipline. Example (ECM Records aesthetic for a dark vinyl app):
   - A shaft of warm orange sunset light cutting across raw architectural concrete
   - Silver-gelatin raindrop ripples on jet-black water
   - Macro warm glowing vacuum tube over brushed dark aluminum
   - Misty Nordic sea cliff in muted slate and charcoal
2. Compress covers to lightweight WebP (`256×256`–`384×384`, target `8–15 KB` each).
3. Add tactile physical micro-detail in CSS: a subtle `1px` specular edge highlight + faint vertical cardboard sleeve spine crease (`left: 6px`, `width: 2px`, subtle dark/light gradient).
4. **Hard Rule**: **Zero text overlaid on cover artwork.** Put track/album titles cleanly beneath or beside the cover, never stamped onto the photography.
