# Designer Visual & App UI Skill (v1.1 Multi-Surface)

English | [简体中文](README.zh-CN.md)

An AI Agent Skill for designing, building, and visually self-auditing **studio-grade visual interfaces and motion deliverables** across **4 surfaces** — **Mobile App UIs** (`390×844` single & linked 4-screen prototypes), **Desktop Web / Dashboards** (`1440×900`), **Deterministic Launch Videos / Motion Graphics** (`1920×1080` & `1080×1920`), and **Editorial Decks / Social Cards** (`3:4`) — completely free of generic "AI template look".

> Distilled from real multi-screen design-engineering workflows originally shared by **不叫韦恩 (`@VaneAILab`)** in *"怎么让 Gemini 4 Neon 做出设计师级别的 App UI"* ([original X Article](https://x.com/VaneAILab/status/2130953227210572166) · live demos at [dinggao.design](https://dinggao.design/library?category=app)), packaged into an executable skill with reference playbooks and zero-dependency Node.js scripts.

---

## Why This Skill Exists

Left unconstrained, coding models default to the cheapest internet UI clichés: purple-blue neon glows, black-gold VIP gradients, card-inside-card stacks, filler micro-labels everywhere, and crude CSS spheres pretending to be 3D objects.

This skill turns design-director guardrails into a repeatable 6-phase agent workflow:

1. **Hard Visual Blacklist + Named Design Movements** — Replaces vague adjectives ("sleek", "premium") with explicit bans, a strict 4-step token system (`Canvas / Surface / Ink / 1 Accent`), and real references (Apple Gallery White, Dieter Rams / Braun / Teenage Engineering OLED Dark, etc.).
2. **Studio 3D Renders + True-Alpha WebP Cutout (`scripts/cutout-white-bg.mjs`)** — Stops the agent from hard-drawing realistic physical heroes in CSS/SVG/Canvas. Converts `#FFFFFF` shadowless studio renders into lightweight `10–35 KB` RGBA WebPs with flood-fill white removal, largest-component speck cleanup, edge despill, and optional `--circular` centroid centering + spindle-hole cutout for zero-wobble rotation.
3. **Ruthless Layout Subtraction** — Enforces `1 visual hero + 1 core interactive zone` per screen with `>= 35%` whitespace and `tabular-nums` alignment on `390×844`.
4. **Dedicated Micro-Text Purge Pass** — Strips invented technical noise (`24-BIT / 96KHZ`, `SIDE A-1`, `KL-001`, `MASTER GAIN`) and bans text overlaid on cover artwork.
5. **Tactile Physics + Linked 4-Screen State Bus** — Builds real angular momentum, continuous dragging, hardware detents, shared cross-screen state sync, and mandatory IIFE scope isolation so multi-screen harnesses never suffer silent `const` redeclaration crashes.
6. **Mandatory Headless Visual Self-Audit (`scripts/render-audit.mjs`)** — Renders exact `390×844 @2x` PNG screenshots in isolated Chrome/Edge tabs via native CDP, traps silent runtime/console errors, checks overflow/broken images/micro-text, and forces the agent to visually inspect every screenshot against a 5-gate checklist before delivery.

---

## Repository Structure

```text
designer-app-ui/
├── SKILL.md                                # Main skill instructions & 6-phase workflow
├── README.md                               # English documentation
├── README.zh-CN.md                         # Chinese documentation
├── LICENSE                                 # MIT License
├── agents/
│   └── openai.yaml                         # Agent metadata (Codex / OpenAI Agents)
├── references/
│   ├── visual-blacklist-and-styles.md      # Hard blacklist, 4-step tokens, 4 style presets
│   ├── 3d-asset-and-cutout-workflow.md     # Studio #FFFFFF 3D prompts & ECM photo cover rules
│   ├── multi-screen-physics-bus.md         # Physics patterns, 4-screen state bus, IIFE isolation
│   ├── visual-self-audit.md                # 390x844 @2x visual audit guide & bug postmortems
│   └── prompt-template.md                  # Copy-paste CN/EN prompt templates & critique playbook
└── scripts/
    ├── cutout-white-bg.mjs                 # Zero-dep Node + ffmpeg true-alpha WebP cutout tool
    └── render-audit.mjs                    # Zero-dep Node + Chrome/Edge CDP 390x844 @2x auditor
```

---

## Installation

### Option 1: Skills CLI (`npx skills`)
```bash
npx skills add misty1999sd/designer-app-ui-skill
```

### Option 2: Manual Install (Antigravity / Codex / Claude Code)
```bash
git clone https://github.com/misty1999sd/designer-app-ui-skill.git ~/.agents/skills/designer-app-ui
```
For Antigravity global discovery (if not already linked automatically):
- **macOS / Linux**:
  ```bash
  ln -s ~/.agents/skills/designer-app-ui ~/.gemini/config/skills/designer-app-ui
  ```
- **Windows (PowerShell)**:
  ```powershell
  New-Item -ItemType Junction -Path "$env:USERPROFILE\.gemini\config\skills\designer-app-ui" -Target "$env:USERPROFILE\.agents\skills\designer-app-ui"
  ```

---

## Bundled Zero-Dependency Scripts

Both scripts require **zero `npm install`** — only **Node.js 22+**, **`ffmpeg`/`ffprobe`** (for cutouts), and local **Chrome / Edge / Chromium** (for visual audits).

### 1. Cut Out `#FFFFFF` Studio 3D Renders into Transparent WebP
```bash
# General 3D hero object (e.g., brushed titanium coin)
node scripts/cutout-white-bg.mjs raw-coin.png coin.webp --size 512

# Rotating disc / 180g vinyl LP (exact circular centering + center spindle hole)
node scripts/cutout-white-bg.mjs raw-vinyl.png vinyl.webp --circular --center-hole-ratio 0.032 --size 512
```

### 2. Render `390×844 @2x` Screenshots & Run Automated Self-Audit
```bash
# Audit one or multiple screens in isolated headless browser tabs
node scripts/render-audit.mjs screen-01.html screen-02.html --out-dir ./audit-out --strict

# Also click a control and verify live DOM mutation + after-click screenshot
node scripts/render-audit.mjs screen-01.html --click "[data-action='toggle']" --out-dir ./audit-out
```

---

## Credits & Attribution

- Original design-engineering methodology, case studies (*Still*, *Vela*, *Aurum*, *Klang*), and Chinese prompt template by **不叫韦恩 (`@VaneAILab`)**: [X Article](https://x.com/VaneAILab/status/2130953227210572166) · [dinggao.design](https://dinggao.design/library?category=app).
- Packaged into an open-source Agent Skill with executable cutout & CDP self-audit tooling under the MIT License.
