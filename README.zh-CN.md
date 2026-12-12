# Designer Visual & App UI Skill（v1.1 跨形态视觉与交互设计技能）

[English](README.md) | 简体中文

一套面向 AI Coding Agent（Antigravity / Gemini 4 Neon / Codex / Claude Code）的实战设计工程 Skill，现已升级支持 **四大视觉形态**：**移动端 App UI**（`390×844` 单屏与 4 屏联动）、**Web 页面与控制台**（`1440×900`）、**产品介绍视频与确定性 HTML 动效**（`1920×1080` / `1080×1920`，支持 `--at-times` 关键帧自检）以及 **图文/演示卡片**（`3:4`），彻底去除「廉价 AI 模板味」。

> 方法论提炼自 **不叫韦恩（`@VaneAILab`）** 的实战长文《怎么让 Gemini 4 Neon 做出设计师级别的 App UI》（[原文链接](https://x.com/VaneAILab/status/2130953227210572166) · 在线成品演示 [dinggao.design](https://dinggao.design/library?category=app)），并进一步封装为可直接执行的 Agent Skill、参考手册与零依赖自动化工具脚本。

---

## 核心解决什么问题？

直接让 AI 生成 App 界面，往往会滑向最廉价的互联网模板均值：蓝紫霓虹光晕、黑金土味 VIP 卡片、卡片套卡片、满屏没人看的灰色技术小字、用 CSS 硬画出来的假发光球。

本 Skill 把艺术总监级的 6 条核心约束固化成可执行流程：

1. **视觉黑名单 + 真实设计流派（替代「高级感」形容词）**：内置硬红线禁令、严格 4 阶色阶体系（`Canvas / Surface / Ink / 单一 Accent`）以及 Apple 纯白画廊风、Dieter Rams / Braun / Teenage Engineering 暗黑工业风等成熟预设。
2. **影棚 3D 渲染 + 真透明 WebP 抠图（`scripts/cutout-white-bg.mjs`）**：禁止用 CSS/SVG 硬画写实主体；通过零依赖 Node + ffmpeg 脚本将纯白底 `#FFFFFF` 3D 实物图精准抠成 `10–35 KB` 真透明 WebP（支持边缘泛洪去白底、最大连通域去杂点、暗底去白边，以及 `--circular` 圆心重居中 + 中心轴孔镂空）。
3. **构图狠心做减法**：死守「1 个视觉主角 + 1 个核心交互区」，留白 ≥ 35%，所有数字强制 `tabular-nums` 等宽对齐。
4. **专门增加「去小字」工序**：初稿后清空所有编造的假专业标签（`24-BIT / 96KHZ`、`KL-001`、`MASTER GAIN` 等），图片/封面上严禁叠字。
5. **物理惯性手感 + 4 屏共享状态总线**：拒绝敷衍的 `scale(0.95)`，提供大动作幅度物理交互、跨屏实时状态联动，以及强制 IIFE 作用域隔离（杜绝多屏联调时顶层 `const` 重复声明导致静默白屏）。
6. **强制无头视觉自检闭环（`scripts/render-audit.mjs`）**：交付前自动用本地 Chrome/Edge 渲染 `390×844 @2x` 高清截图，拦截静默 JS 异常、断图、横向溢出和微字噪音，并强制 Agent 读图过 5 项验收清单。

---

## 目录结构

```text
designer-app-ui/
├── SKILL.md                                # Skill 主指令（6 阶段执行流程）
├── README.md                               # 英文文档
├── README.zh-CN.md                         # 中文文档
├── LICENSE                                 # MIT 协议
├── agents/
│   └── openai.yaml                         # 多 Agent 兼容元数据
├── references/
│   ├── visual-blacklist-and-styles.md      # 视觉黑名单、4 阶色系与 4 套流派预设
│   ├── 3d-asset-and-cutout-workflow.md     # 影棚 #FFFFFF 3D 提示词与 ECM 摄影封面规范
│   ├── multi-screen-physics-bus.md         # 物理动效模式、4 屏状态总线与 IIFE 隔离规范
│   ├── visual-self-audit.md                # 390x844 @2x 自检指南与真实 Bug 复盘
│   └── prompt-template.md                  # 可直接复制的中英双语提示词模板 & 反馈手册
└── scripts/
    ├── cutout-white-bg.mjs                 # 零依赖 Node + ffmpeg 白底真透明 WebP 抠图脚本
    └── render-audit.mjs                    # 零依赖 Node + Chrome/Edge CDP 390x844 @2x 自检脚本
```

---

## 安装方式

### 方式一：Skills CLI 一键安装
```bash
npx skills add misty1999sd/designer-app-ui-skill
```

### 方式二：手动安装（Antigravity / Codex / Claude Code）
```bash
git clone https://github.com/misty1999sd/designer-app-ui-skill.git ~/.agents/skills/designer-app-ui
```
Antigravity 全局挂载（如尚未自动链接）：
- **Windows (PowerShell)**：
  ```powershell
  New-Item -ItemType Junction -Path "$env:USERPROFILE\.gemini\config\skills\designer-app-ui" -Target "$env:USERPROFILE\.agents\skills\designer-app-ui"
  ```
- **macOS / Linux**：
  ```bash
  ln -s ~/.agents/skills/designer-app-ui ~/.gemini/config/skills/designer-app-ui
  ```

---

## 内置零依赖脚本用法

无需 `npm install`，仅需 **Node.js 22+**、**`ffmpeg`/`ffprobe`**（抠图用）以及本地 **Chrome / Edge / Chromium**（自检用）。

### 1. 白底 3D 渲染图 → 真透明 WebP
```bash
# 通用 3D 主体（如拉丝钛金币）
node scripts/cutout-white-bg.mjs raw-coin.png coin.webp --size 512

# 旋转圆盘 / 180g 黑胶（像素级圆心重居中 + 镂空中心轴孔，零偏心旋转）
node scripts/cutout-white-bg.mjs raw-vinyl.png vinyl.webp --circular --center-hole-ratio 0.032 --size 512
```

### 2. 渲染 `390×844 @2x` 截图并执行视觉自检
```bash
# 单屏或多屏隔离标签页自检
node scripts/render-audit.mjs screen-01.html screen-02.html --out-dir ./audit-out --strict

# 附带点击交互验证（输出点击前后 DOM 变化与对比截图）
node scripts/render-audit.mjs screen-01.html --click "[data-action='toggle']" --out-dir ./audit-out
```

---

## 致谢与出处

- 原始方法论、4 套完整案例（*Still* / *Vela* / *Aurum* / *Klang*）及中文提示词模板源自 **不叫韦恩（`@VaneAILab`）**：[X 原文](https://x.com/VaneAILab/status/2130953227210572166) · [dinggao.design](https://dinggao.design/library?category=app)。
- 本仓库将其结构化为开源 Agent Skill，并补充零依赖透明抠图与 CDP 无头视觉自检脚本（MIT License）。
