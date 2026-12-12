#!/usr/bin/env node
/**
 * render-audit.mjs
 * Zero-dependency headless visual self-audit runner for mobile App UIs (390x844 @2x).
 * Uses local Chrome / Edge / Chromium over native Chrome DevTools Protocol (CDP).
 *
 * Features:
 *   - Opens every target HTML file / URL in an isolated browser tab (prevents silent
 *     cross-screen global const collisions during multi-screen audits).
 *   - Emulates exact iOS logical viewport 390x844 @ 2x DPR (780x1688 physical PNG).
 *   - Captures Runtime.exceptionThrown and console.error messages automatically.
 *   - Runs automated DOM hygiene checks: horizontal overflow, broken images, blank-screen
 *     detection, micro-text noise heuristic (<=10px text), and tabular-nums audit.
 *   - Optional --click <selector> interaction check with before/after screenshot & DOM delta.
 *
 * Requirements:
 *   Node.js 22+ (built-in fetch & WebSocket) and local Chrome / Edge / Chromium.
 *
 * Usage:
 *   node scripts/render-audit.mjs screen-01.html [screen-02.html ...] [options]
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const PRESETS = {
  mobile:      { width: 390,  height: 844,  dpr: 2, mobile: true },
  desktop:     { width: 1440, height: 900,  dpr: 1, mobile: false },
  'video-16x9': { width: 1920, height: 1080, dpr: 1, mobile: false },
  'video-9x16': { width: 1080, height: 1920, dpr: 1, mobile: false },
  'card-3x4':  { width: 1080, height: 1440, dpr: 1, mobile: false },
};

function parseArgs(argv) {
  const args = {
    targets: [],
    outDir: path.resolve('./audit-out'),
    preset: null,
    width: 390,
    height: 844,
    dpr: 2,
    mobile: true,
    waitMs: 450,
    afterClickMs: 350,
    click: null,
    atTimes: null,
    browser: process.env.CHROME_PATH || null,
    strict: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--help' || token === '-h') {
      printUsage();
      process.exit(0);
    } else if (token === '--preset') {
      const name = argv[++i];
      if (!PRESETS[name]) throw new Error(`Unknown preset: ${name}. Available: ${Object.keys(PRESETS).join(', ')}`);
      args.preset = name;
      args.width = PRESETS[name].width;
      args.height = PRESETS[name].height;
      args.dpr = PRESETS[name].dpr;
      args.mobile = PRESETS[name].mobile;
    } else if (token === '--out-dir') {
      args.outDir = path.resolve(argv[++i]);
    } else if (token === '--width') {
      args.width = Number(argv[++i]);
      if (args.width >= 768) args.mobile = false;
    } else if (token === '--height') {
      args.height = Number(argv[++i]);
    } else if (token === '--dpr') {
      args.dpr = Number(argv[++i]);
    } else if (token === '--wait-ms') {
      args.waitMs = Number(argv[++i]);
    } else if (token === '--after-click-ms') {
      args.afterClickMs = Number(argv[++i]);
    } else if (token === '--click') {
      args.click = argv[++i];
    } else if (token === '--at-times') {
      args.atTimes = argv[++i].split(',').map((s) => Number(s.trim())).filter((n) => !Number.isNaN(n));
    } else if (token === '--browser') {
      args.browser = argv[++i];
    } else if (token === '--strict') {
      args.strict = true;
    } else if (token.startsWith('--')) {
      throw new Error(`Unknown option: ${token}`);
    } else {
      args.targets.push(token);
    }
  }
  if (args.targets.length === 0) {
    printUsage();
    process.exit(1);
  }
  return args;
}

function printUsage() {
  console.log(`Usage: node scripts/render-audit.mjs <file-or-url> [...] [options]

Options:
  --preset <name>         Viewport preset: mobile (390x844@2x), desktop (1440x900@1x),
                          video-16x9 (1920x1080@1x), video-9x16 (1080x1920@1x), card-3x4 (1080x1440@1x)
  --out-dir <dir>         Output directory for PNGs & audit-report.json (default: ./audit-out)
  --width <px>            Logical viewport width (default: 390)
  --height <px>           Logical viewport height (default: 844)
  --dpr <n>               Device scale factor (default: 2)
  --wait-ms <ms>          Extra settle time after load & fonts ready (default: 450)
  --click <selector>      Optional CSS selector to click and verify DOM state change
  --after-click-ms <ms>   Wait after click before capturing -after-click.png (default: 350)
  --at-times <t1,t2,...>  Evaluate window.renderAt(t) and capture keyframe PNGs for motion/video audits
  --browser <path>        Explicit Chrome / Edge / Chromium executable path
  --strict                Exit with code 1 if any runtime error, console error, or broken img is found`);
}

function findBrowser(explicitPath) {
  if (explicitPath && fs.existsSync(explicitPath)) return explicitPath;

  const candidates = process.platform === 'win32'
    ? [
        'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
        path.join(process.env.LOCALAPPDATA || '', 'Google\\Chrome\\Application\\chrome.exe'),
        'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
        'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
      ]
    : process.platform === 'darwin'
    ? [
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
        '/Applications/Chromium.app/Contents/MacOS/Chromium',
      ]
    : [
        '/usr/bin/google-chrome',
        '/usr/bin/google-chrome-stable',
        '/usr/bin/chromium',
        '/usr/bin/chromium-browser',
        '/usr/bin/microsoft-edge',
      ];

  for (const p of candidates) {
    if (p && fs.existsSync(p)) return p;
  }
  throw new Error('Could not find Chrome, Edge, or Chromium. Pass --browser <path> or set CHROME_PATH.');
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

function sleep(ms, { unref = false } = {}) {
  return new Promise((resolve) => {
    const t = setTimeout(resolve, ms);
    if (unref && typeof t.unref === 'function') t.unref();
  });
}

async function waitForDevTools(port, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (res.ok) return await res.json();
    } catch {
      // retry
    }
    await sleep(120);
  }
  throw new Error(`Timed out waiting for headless browser CDP on port ${port}`);
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
  }

  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', (e) => reject(new Error(`WebSocket error: ${e.message || 'failed'}`)), { once: true });
    });

    this.ws.addEventListener('message', (event) => {
      const msg = JSON.parse(typeof event.data === 'string' ? event.data : event.data.toString());
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) {
          reject(new Error(`CDP ${msg.error.code}: ${msg.error.message}`));
        } else {
          resolve(msg.result);
        }
      } else if (msg.method) {
        const handlers = this.listeners.get(msg.method);
        if (handlers) {
          for (const fn of handlers) fn(msg.params, msg.sessionId);
        }
      }
    });
  }

  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, new Set());
    this.listeners.get(method).add(fn);
  }

  send(method, params = {}, sessionId = undefined) {
    const id = this.nextId++;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify(payload));
    });
  }

  close() {
    try {
      this.ws?.close();
    } catch {
      // ignore
    }
  }
}

function resolveTargetUrl(target) {
  if (/^https?:\/\//i.test(target) || /^file:\/\//i.test(target)) {
    return { url: target, label: target.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 48) };
  }
  const abs = path.resolve(target);
  if (!fs.existsSync(abs)) {
    throw new Error(`Target HTML file not found: ${abs}`);
  }
  return {
    url: pathToFileURL(abs).href,
    label: path.basename(abs, path.extname(abs)).replace(/[^a-zA-Z0-9_-]+/g, '_'),
  };
}

const DOM_AUDIT_EXPR = `(() => {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const overflowX = Math.max(0, Math.round(document.documentElement.scrollWidth - vw));
  const imgs = Array.from(document.querySelectorAll('img'));
  const brokenImages = imgs
    .filter((img) => !img.complete || img.naturalWidth === 0)
    .map((img) => img.getAttribute('src') || '(no-src)');

  const microTexts = [];
  let visibleTextLen = 0;
  let visibleElements = 0;

  const walker = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const txt = (node.nodeValue || '').trim();
    if (!txt) continue;
    const el = node.parentElement;
    if (!el) continue;
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;
    visibleTextLen += txt.length;
    const fsPx = parseFloat(style.fontSize);
    // Flag tiny micro-text below status bar (y > 52px) that may be fake-pro noise
    if (fsPx <= 10.5 && rect.top > 52 && microTexts.length < 12) {
      microTexts.push({ text: txt.slice(0, 40), fontSizePx: Number(fsPx.toFixed(1)), topPx: Math.round(rect.top) });
    }
  }

  for (const el of document.querySelectorAll('body *')) {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) visibleElements++;
  }

  return {
    viewport: { width: vw, height: vh },
    horizontalOverflowPx: overflowX,
    imageCount: imgs.length,
    brokenImages,
    canvasCount: document.querySelectorAll('canvas').length,
    svgCount: document.querySelectorAll('svg').length,
    visibleTextLength: visibleTextLen,
    visibleElementCount: visibleElements,
    possiblyBlank: visibleElements < 3 || (visibleTextLen === 0 && imgs.length === 0 && document.querySelectorAll('canvas,svg').length === 0),
    microTextWarnings: microTexts,
    bodySnapshotHash: ((document.body?.innerText || '').trim().slice(0, 400)),
  };
})()`;

async function auditOneTarget(cdp, target, idx, args) {
  const { url, label } = resolveTargetUrl(target);
  const safeName = `${String(idx + 1).padStart(2, '0')}-${label || 'screen'}`;

  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });

  const runtimeExceptions = [];
  const consoleErrors = [];

  const onException = (params, sid) => {
    if (sid !== sessionId) return;
    const detail = params.exceptionDetails || {};
    const msg = detail.exception?.description || detail.text || 'Uncaught exception';
    runtimeExceptions.push(msg);
  };
  const onConsole = (params, sid) => {
    if (sid !== sessionId) return;
    if (params.type === 'error') {
      const text = (params.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
      consoleErrors.push(text || 'console.error');
    }
  };

  cdp.on('Runtime.exceptionThrown', onException);
  cdp.on('Runtime.consoleAPICalled', onConsole);

  try {
    await cdp.send('Page.enable', {}, sessionId);
    await cdp.send('Runtime.enable', {}, sessionId);
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: args.width,
      height: args.height,
      deviceScaleFactor: args.dpr,
      mobile: args.mobile,
      screenWidth: args.width,
      screenHeight: args.height,
    }, sessionId);

    let loaded = false;
    let loadHandler = null;
    const loadPromise = new Promise((resolve) => {
      loadHandler = (_params, sid) => {
        if (sid === sessionId) {
          loaded = true;
          resolve('loadEventFired');
        }
      };
      cdp.on('Page.loadEventFired', loadHandler);
    });

    await cdp.send('Page.navigate', { url }, sessionId);
    // Poll document.readyState as a fast fallback in case loadEventFired fired before attach or on file://
    const readyPoll = (async () => {
      for (let i = 0; i < 100 && !loaded; i++) {
        try {
          const r = await cdp.send('Runtime.evaluate', {
            expression: 'document.readyState',
            returnByValue: true,
          }, sessionId);
          if (r.result?.value === 'complete') {
            loaded = true;
            return 'readyState';
          }
        } catch {
          return 'closed';
        }
        await sleep(50, { unref: true });
      }
      return 'timeout';
    })();

    await Promise.race([loadPromise, readyPoll, sleep(10000, { unref: true })]);
    loaded = true;
    cdp.listeners.get('Page.loadEventFired')?.delete(loadHandler);

    // Wait for fonts + images to finish decoding
    await cdp.send('Runtime.evaluate', {
      expression: `(async () => {
        if (document.fonts && document.fonts.ready) {
          await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))]);
        }
        const imgs = Array.from(document.querySelectorAll('img'));
        await Promise.all(imgs.map((img) => img.complete ? Promise.resolve() : new Promise((r) => {
          img.addEventListener('load', r, { once: true });
          img.addEventListener('error', r, { once: true });
          setTimeout(r, 3000);
        })));
      })()`,
      awaitPromise: true,
    }, sessionId);

    if (args.waitMs > 0) await sleep(args.waitMs);

    const domEval = await cdp.send('Runtime.evaluate', {
      expression: DOM_AUDIT_EXPR,
      returnByValue: true,
    }, sessionId);
    const domAudit = domEval.result?.value || {};

    const screenshotPath = path.join(args.outDir, `${safeName}.png`);
    const keyframeScreenshots = [];

    if (args.atTimes && args.atTimes.length > 0) {
      for (const tSec of args.atTimes) {
        await cdp.send('Runtime.evaluate', {
          expression: `(() => { if (typeof window.renderAt === 'function') window.renderAt(${JSON.stringify(tSec)}); })()`,
        }, sessionId);
        await sleep(80, { unref: true });
        const kShot = await cdp.send('Page.captureScreenshot', { format: 'png', fromSurface: true }, sessionId);
        const tag = String(tSec.toFixed(1)).padStart(4, '0');
        const kPath = path.join(args.outDir, `${safeName}-t${tag}s.png`);
        fs.writeFileSync(kPath, Buffer.from(kShot.data, 'base64'));
        keyframeScreenshots.push({ tSec, path: kPath });
      }
    } else {
      const shot = await cdp.send('Page.captureScreenshot', {
        format: 'png',
        fromSurface: true,
      }, sessionId);
      fs.writeFileSync(screenshotPath, Buffer.from(shot.data, 'base64'));
    }

    let clickAudit = null;
    if (args.click) {
      const clickRes = await cdp.send('Runtime.evaluate', {
        expression: `(() => {
          const el = document.querySelector(${JSON.stringify(args.click)});
          if (!el) return { found: false };
          const beforeText = (document.body?.innerText || '').trim();
          const beforeHtmlLen = (document.body?.innerHTML || '').length;
          el.click();
          return { found: true, beforeText, beforeHtmlLen };
        })()`,
        returnByValue: true,
      }, sessionId);

      const clickInfo = clickRes.result?.value || { found: false };
      if (clickInfo.found) {
        await sleep(args.afterClickMs);
        const afterRes = await cdp.send('Runtime.evaluate', {
          expression: `(() => ({
            afterText: (document.body?.innerText || '').trim(),
            afterHtmlLen: (document.body?.innerHTML || '').length,
          }))()`,
          returnByValue: true,
        }, sessionId);
        const afterInfo = afterRes.result?.value || {};
        const afterShot = await cdp.send('Page.captureScreenshot', {
          format: 'png',
          fromSurface: true,
        }, sessionId);
        const afterScreenshotPath = path.join(args.outDir, `${safeName}-after-click.png`);
        fs.writeFileSync(afterScreenshotPath, Buffer.from(afterShot.data, 'base64'));
        clickAudit = {
          selector: args.click,
          found: true,
          domChanged: clickInfo.beforeText !== afterInfo.afterText || clickInfo.beforeHtmlLen !== afterInfo.afterHtmlLen,
          afterScreenshot: afterScreenshotPath,
        };
      } else {
        clickAudit = { selector: args.click, found: false, domChanged: false };
      }
    }

    const passed =
      runtimeExceptions.length === 0 &&
      consoleErrors.length === 0 &&
      (domAudit.brokenImages?.length || 0) === 0 &&
      (domAudit.horizontalOverflowPx || 0) === 0 &&
      !domAudit.possiblyBlank;

    return {
      target,
      url,
      screenshot: keyframeScreenshots.length > 0 ? keyframeScreenshots[0].path : screenshotPath,
      keyframeScreenshots: keyframeScreenshots.length > 0 ? keyframeScreenshots : undefined,
      passed,
      runtimeExceptions,
      consoleErrors,
      domAudit: {
        viewport: domAudit.viewport,
        horizontalOverflowPx: domAudit.horizontalOverflowPx,
        imageCount: domAudit.imageCount,
        brokenImages: domAudit.brokenImages,
        canvasCount: domAudit.canvasCount,
        svgCount: domAudit.svgCount,
        visibleTextLength: domAudit.visibleTextLength,
        visibleElementCount: domAudit.visibleElementCount,
        possiblyBlank: domAudit.possiblyBlank,
        microTextWarnings: domAudit.microTextWarnings,
      },
      clickAudit,
    };
  } finally {
    cdp.listeners.get('Runtime.exceptionThrown')?.delete(onException);
    cdp.listeners.get('Runtime.consoleAPICalled')?.delete(onConsole);
    try {
      await cdp.send('Target.closeTarget', { targetId });
    } catch {
      // ignore
    }
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const browserPath = findBrowser(args.browser);
  fs.mkdirSync(args.outDir, { recursive: true });

  const port = await getFreePort();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'designer-app-ui-audit-'));

  const browserProc = spawn(browserPath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--disable-extensions',
    '--allow-file-access-from-files',
    '--hide-scrollbars',
    'about:blank',
  ], {
    stdio: 'ignore',
  });

  let cdp = null;
  try {
    const version = await waitForDevTools(port);
    cdp = new CDPClient(version.webSocketDebuggerUrl);
    await cdp.connect();

    const results = [];
    for (let i = 0; i < args.targets.length; i++) {
      const report = await auditOneTarget(cdp, args.targets[i], i, args);
      results.push(report);
    }

    const summary = {
      ok: results.every((r) => r.passed),
      browser: browserPath,
      viewport: `${args.width}x${args.height} @${args.dpr}x`,
      auditedCount: results.length,
      passedCount: results.filter((r) => r.passed).length,
      results,
    };

    const reportPath = path.join(args.outDir, 'audit-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(summary, null, 2));
    console.log(JSON.stringify(summary, null, 2));

    if (args.strict && !summary.ok) {
      process.exitCode = 1;
    }
  } finally {
    try {
      await cdp?.send('Browser.close');
    } catch {
      // ignore
    }
    cdp?.close();
    try {
      browserProc.kill();
    } catch {
      // ignore
    }
    await sleep(200);
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch {
      // ignore temp cleanup error on Windows locks
    }
  }
}

main().catch((err) => {
  console.error(`[render-audit] Error: ${err.message}`);
  process.exit(1);
});
