# Multi-Surface Adaptation Guide (App · Web · Video/Motion · Decks)

The core craft rules — **Visual Blacklist**, **4-Step Token Restraint**, **Real 3D/Photographic Assets**, **Ruthless Subtraction + Micro-Text Purge**, **Physical Motion**, and **Headless Visual Self-Audit** — apply far beyond mobile App UIs. Adapt the grid, safe areas, and audit presets per target surface:

---

## 1. Surface & Viewport Matrix

| Surface | `render-audit.mjs` Preset | Logical Viewport | Whitespace Floor | Core Structural Rule |
| :--- | :--- | :--- | :--- | :--- |
| **Mobile App UI** | `--preset mobile` | `390×844 @2x` | `>= 35%` | `52px` top iOS safe area, `1 hero + 1 core interaction zone`, bottom Home Indicator clearance. |
| **Desktop Web / Dashboard** | `--preset desktop` | `1440×900 @1x` | `>= 35%` | Above-the-fold carries `1 hero statement/visual + 1 primary CTA`. Use flat `1px` surface partitions; ban nested bento cards inside cards. |
| **Landscape Launch Video / Motion** | `--preset video-16x9` | `1920×1080 @1x` | `>= 40%` | **1 idea per shot** (`2.5–6s`), conclusion-based **Action Title** (`>= 44px`), real UI/CLI captures or studio 3D WebPs instead of abstract particle noise, `80px` broadcast safe margins. |
| **Vertical Short Video (Shorts / Reels)** | `--preset video-9x16` | `1080×1920 @1x` | `>= 40%` | Keep focal text & visuals inside center safe band (`top >= 220px`, `bottom >= 340px`) clear of platform UI chrome. |
| **Editorial Deck / Social Card** | `--preset card-3x4` | `1080×1440 @1x` | `>= 35%` | One takeaway headline + one decisive visual/chart; zero decorative catalog codes or crowded footers. |

---

## 2. Adapting the 6 Rules to Web & Dashboards

- **Kill Generic SaaS Slop**: Ban purple hero blobs, glassmorphic dark-navy gradient grids, floating fake 3D badges, and "Trusted by..." clutter walls.
- **Typography Scale**: Pair one crisp geometric/neo-grotesk display scale (`clamp(40px, 5vw, 72px)`, tight tracking `-0.03em`) with high-contrast body text (`16–18px`, `100%` / `55%` ink). Every KPI, pricing tier, and metric table uses `tabular-nums`.
- **Single Accent Discipline**: One restrained accent reserved for primary CTA, active tab dot, or key data series highlight.

---

## 3. Adapting the 6 Rules to Product Launch Videos & Motion Graphics

Motion pieces suffer from the exact same "AI template look" as apps when left unconstrained (neon cyber-grids, spinning glowing orbs, 12 simultaneous sliding cards, unreadably tiny terminal dumps).

### Motion Craft Rules
1. **Deterministic Time Function**: Build HTML/CSS/SVG/Canvas motion compositions around a single pure evaluator `window.renderAt(tSec)` (Disney principle: `state = f(t)`). Never rely on flaky wall-clock `setInterval` during frame capture.
2. **Real Proof > Abstract Decoration**: Show **real product artifacts** — crisp re-rendered CLI outputs, real data charts, real 1-page templates, and studio 3D `#FFFFFF`-cutout WebPs — never generic glowing wireframe globes.
3. **Typography & Pacing Discipline**:
   - Every shot delivers **1 crisp takeaway** (pair with `rigorous-research` Action Titles + Harvard *Context → Stakes → Thesis* opening!).
   - Keep on-screen text scannable in `<= 2 seconds`: big display headline (`56–96px`), at most 1 concise supporting line (`24–30px`), and crisp primary-source footnote (`16–18px` subtle ink, readable at 1080p).
   - Animate numbers smoothly with `tabular-nums` so counters never jitter horizontally.
4. **Physical Timing & Spacing**:
   - Use asymmetric motion phases (short anticipation → decisive launch → smooth `cubic-bezier(0.22, 1, 0.36, 1)` settle).
   - Stagger secondary elements `60–120ms` behind the primary hero so the viewer's eye always knows where to land first.
5. **Mandatory Keyframe Visual Audit**:
   Before encoding a full video, sample representative keyframes across every scene apex with `render-audit.mjs`:
   ```bash
   node scripts/render-audit.mjs composition.html --preset video-16x9 --at-times 1.5,7.5,14,22,31,40,46 --out-dir ./audit-frames --strict
   ```
   Visually inspect EVERY keyframe PNG via `read_file` to catch clipped typography, off-center 3D assets, low contrast, or timing collisions *before* rendering the final MP4.
