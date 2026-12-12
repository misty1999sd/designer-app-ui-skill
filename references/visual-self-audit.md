# Headless Visual Self-Audit Guide (`390×844 @2x`)

LLMs routinely believe generated HTML looks flawless while the actual browser render has glaring defects. **Never treat code completion as visual completion.**

---

## 1. Two Real-World Bugs Caught Only by Reading Screenshots

1. **Opaque White Background Occluding the Top Bar**
   - *Symptom*: After increasing the 3D coin's toss height, an opaque rectangular white patch behind the coin covered the top navigation bar mid-animation.
   - *Fix*: Replaced opaque asset with a true RGBA transparent WebP (`scripts/cutout-white-bg.mjs`) and gave the top status/navigation bar a higher `z-index` than the hero layer.
2. **Silent Script Redeclaration Blanking Screens 02–04**
   - *Symptom*: Screen 01 rendered completely, while Screens 02, 03, and 04 had empty faders, lists, and lyrics because a shared harness loaded all 4 screens in one document and hit a top-level `const` collision.
   - *Fix*: Wrapped every screen's script in an isolated IIFE (`(() => { ... })()`) and checked `Runtime.exceptionThrown` via CDP in `scripts/render-audit.mjs`.

---

## 2. Running the Bundled Audit Script

```bash
# Single screen
node scripts/render-audit.mjs ./screen-01.html --out-dir ./audit-out

# Multi-screen batch (each screen opens in a fresh isolated 390x844 @2x tab)
node scripts/render-audit.mjs ./screen-01.html ./screen-02.html ./screen-03.html ./screen-04.html --out-dir ./audit-out

# Wait extra time for intro animations or test a custom selector click before capture
node scripts/render-audit.mjs ./screen-01.html --wait-ms 800 --click "[data-action='toggle']" --out-dir ./audit-out
```

### What `scripts/render-audit.mjs` Automates
- Auto-discovers Chrome, Edge, or Chromium locally (Windows/macOS/Linux) with **zero npm dependencies** (uses native Node.js WebSocket + Chrome DevTools Protocol).
- Emulates an exact mobile viewport: `width: 390`, `height: 844`, `deviceScaleFactor: 2` (`780×1688` crisp PNG), `mobile: true`.
- Captures all **uncaught JavaScript exceptions** (`Runtime.exceptionThrown`) and **console errors**.
- Runs automated DOM hygiene checks:
  - Broken or zero-width `<img>` elements (`brokenImages`)
  - Horizontal overflow beyond `390px` (`horizontalOverflowPx`)
  - Tiny micro-text count (`fontSize <= 10px` heuristic to spot leftover noise)
  - Optional interactive click test (`--click <selector>`) reporting before/after DOM text/attribute delta
- Outputs both high-resolution PNG screenshots and a machine-readable `audit-report.json`.

---

## 3. Mandatory 5-Gate Visual Inspection Checklist

After running `scripts/render-audit.mjs`, **open and visually inspect every PNG** (e.g., via `read_file`) and verify all 5 gates before delivering:

1. **Focal Clarity**: Does the screen contain at most **1 visual hero + 1 core interactive zone** (never > 2 competing visual centers), with `>= 35%` breathing whitespace?
2. **Zero Overlap / Clipping**: Are the top `52px` iOS status bar and nav header completely unobstructed? Is any text awkwardly wrapped, truncated, or colliding with icons/buttons? Are bottom controls clear of the Home Indicator?
3. **Zero AI Slop & Micro-Text Noise**: Are there any leftover gray decorative micro-labels (`24-BIT / 96KHZ`, `KL-001`), text overlaid on cover art, white cutout halos, or blacklist colors (purple glow, black-gold VIP, card-in-card nesting)?
4. **Typographic Precision**: Are all numbers/balances/timers aligned with `tabular-nums`, and is primary/secondary text contrast crisp and instantly scannable?
5. **Real Interactive State**: Does interacting with the primary control (click, drag, toggle, scrub) visibly mutate UI state — and when multi-screen, propagate across sibling screens cleanly with `0` console/runtime errors?

If **any single gate fails**, fix the root cause in code and re-run the audit loop until all screens pass 5/5.
