#!/usr/bin/env node
/**
 * cutout-white-bg.mjs
 * Zero-dependency Node.js + ffmpeg script that converts studio 3D renders on pure #FFFFFF
 * backgrounds into ultra-lightweight true-alpha RGBA WebP assets.
 *
 * Features:
 *   1. Border 4-connected BFS flood-fill to remove exterior white background
 *      (preserves bright specular highlights inside the object).
 *   2. Largest connected component retention (automatically removes stray specks/dust).
 *   3. Soft anti-aliased edge feathering + white-fringe color decontamination
 *      so edges look clean on both pure white (#FFFFFF) and OLED dark (#08080A).
 *   4. Optional --circular mode (for vinyl LPs, coins, dials): pixel-accurate centroid
 *      and radius calculation, optional center spindle-hole cutout, and exact square
 *      re-centering for zero-wobble 60fps rotation.
 *
 * Usage:
 *   node scripts/cutout-white-bg.mjs <input> <output.webp> [options]
 *
 * Options:
 *   --size <px>               Output square/max dimension in px (default: 512)
 *   --threshold <0-255>       White luminance cutoff for flood-fill (default: 242)
 *   --chroma <0-255>          Max RGB channel spread considered neutral white (default: 22)
 *   --feather <0-60>          Soft alpha ramp width below threshold (default: 20)
 *   --pad <ratio>             Safety padding ratio around cropped object (default: 0.03)
 *   --circular                Center by exact bounding circle for zero-wobble rotation
 *   --center-hole-ratio <r>   Punch centered transparent hole (fraction of radius, e.g. 0.032)
 *   --quality <1-100>         WebP RGB quality (default: 85)
 *   --lossless                Use lossless WebP compression
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

function parseArgs(argv) {
  const args = {
    input: null,
    output: null,
    size: 512,
    threshold: 242,
    chroma: 22,
    feather: 20,
    pad: 0.03,
    circular: false,
    centerHoleRatio: 0,
    quality: 85,
    lossless: false,
  };
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--help' || token === '-h') {
      printUsage();
      process.exit(0);
    } else if (token === '--circular') {
      args.circular = true;
    } else if (token === '--lossless') {
      args.lossless = true;
    } else if (token === '--size') {
      args.size = Number(argv[++i]);
    } else if (token === '--threshold') {
      args.threshold = Number(argv[++i]);
    } else if (token === '--chroma') {
      args.chroma = Number(argv[++i]);
    } else if (token === '--feather') {
      args.feather = Number(argv[++i]);
    } else if (token === '--pad') {
      args.pad = Number(argv[++i]);
    } else if (token === '--center-hole-ratio') {
      args.centerHoleRatio = Number(argv[++i]);
    } else if (token === '--quality') {
      args.quality = Number(argv[++i]);
    } else if (token.startsWith('--')) {
      throw new Error(`Unknown option: ${token}`);
    } else {
      positional.push(token);
    }
  }
  if (positional.length < 2) {
    printUsage();
    process.exit(1);
  }
  args.input = path.resolve(positional[0]);
  args.output = path.resolve(positional[1]);
  return args;
}

function printUsage() {
  console.log(`Usage: node scripts/cutout-white-bg.mjs <input> <output.webp> [options]

Options:
  --size <px>               Output max/square dimension in px (default: 512)
  --threshold <0-255>       White luminance cutoff for flood-fill (default: 242)
  --chroma <0-255>          Max RGB spread considered white (default: 22)
  --feather <0-60>          Soft edge alpha feather range (default: 20)
  --pad <ratio>             Padding fraction around object (default: 0.03)
  --circular                Re-center strictly on bounding circle for zero-wobble spin
  --center-hole-ratio <r>   Punch transparent center spindle hole (e.g. 0.032 for LP)
  --quality <1-100>         WebP quality (default: 85)
  --lossless                Encode lossless WebP`);
}

function runOrThrow(cmd, cmdArgs, options = {}) {
  const res = spawnSync(cmd, cmdArgs, {
    maxBuffer: 256 * 1024 * 1024,
    ...options,
  });
  const stderr = res.stderr ? res.stderr.toString('utf8').trim() : '';
  if (res.status !== 0 && res.status !== null) {
    throw new Error(`${cmd} exited with code ${res.status}${stderr ? `:\n${stderr}` : ''}`);
  }
  if (res.error) {
    throw new Error(`Failed to execute ${cmd}: ${res.error.message}${stderr ? `\n${stderr}` : ''}`);
  }
  return res;
}

function probeDimensions(inputPath) {
  const res = runOrThrow('ffprobe', [
    '-v', 'error',
    '-select_streams', 'v:0',
    '-show_entries', 'stream=width,height',
    '-of', 'json',
    inputPath,
  ]);
  const data = JSON.parse(res.stdout.toString('utf8'));
  const stream = data.streams?.[0];
  if (!stream?.width || !stream?.height) {
    throw new Error(`Could not determine image dimensions for ${inputPath}`);
  }
  return { width: stream.width, height: stream.height };
}

function decodeToRgba(inputPath) {
  const res = runOrThrow('ffmpeg', [
    '-v', 'error',
    '-i', inputPath,
    '-f', 'rawvideo',
    '-pix_fmt', 'rgba',
    'pipe:1',
  ]);
  return Buffer.from(res.stdout);
}

function isNearWhite(r, g, b, threshold, chroma) {
  const max = r > g ? (r > b ? r : b) : (g > b ? g : b);
  const min = r < g ? (r < b ? r : b) : (g < b ? g : b);
  return min >= threshold && (max - min) <= chroma;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(args.input)) {
    throw new Error(`Input file not found: ${args.input}`);
  }

  const { width: W, height: H } = probeDimensions(args.input);
  const totalPixels = W * H;
  const rgba = decodeToRgba(args.input);
  if (rgba.length < totalPixels * 4) {
    throw new Error(`Decoded RGBA buffer too small (${rgba.length} bytes for ${W}x${H})`);
  }

  // 1. Border 4-connected BFS flood-fill to mark exterior background
  const bg = new Uint8Array(totalPixels);
  const queue = new Int32Array(totalPixels);
  let head = 0;
  let tail = 0;

  const trySeed = (x, y) => {
    const idx = y * W + x;
    if (bg[idx]) return;
    const off = idx * 4;
    const a = rgba[off + 3];
    if (a < 16 || isNearWhite(rgba[off], rgba[off + 1], rgba[off + 2], args.threshold, args.chroma)) {
      bg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < W; x++) {
    trySeed(x, 0);
    trySeed(x, H - 1);
  }
  for (let y = 1; y < H - 1; y++) {
    trySeed(0, y);
    trySeed(W - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % W;
    const y = (idx - x) / W;

    if (x > 0) trySeed(x - 1, y);
    if (x + 1 < W) trySeed(x + 1, y);
    if (y > 0) trySeed(x, y - 1);
    if (y + 1 < H) trySeed(x, y + 1);
  }

  // 2. Keep only the largest connected foreground component (clears stray specks)
  const visited = new Uint8Array(totalPixels);
  const compQueue = new Int32Array(totalPixels);
  const compPixels = new Int32Array(totalPixels);
  let bestCount = 0;
  let bestPixels = null;

  for (let i = 0; i < totalPixels; i++) {
    if (bg[i] || visited[i]) continue;
    let cHead = 0;
    let cTail = 0;
    visited[i] = 1;
    compQueue[cTail++] = i;

    while (cHead < cTail) {
      const curr = compQueue[cHead++];
      const x = curr % W;
      const y = (curr - x) / W;

      if (x > 0) {
        const n = curr - 1;
        if (!bg[n] && !visited[n]) { visited[n] = 1; compQueue[cTail++] = n; }
      }
      if (x + 1 < W) {
        const n = curr + 1;
        if (!bg[n] && !visited[n]) { visited[n] = 1; compQueue[cTail++] = n; }
      }
      if (y > 0) {
        const n = curr - W;
        if (!bg[n] && !visited[n]) { visited[n] = 1; compQueue[cTail++] = n; }
      }
      if (y + 1 < H) {
        const n = curr + W;
        if (!bg[n] && !visited[n]) { visited[n] = 1; compQueue[cTail++] = n; }
      }
    }

    if (cTail > bestCount) {
      bestCount = cTail;
      bestPixels = compQueue.slice(0, cTail);
    }
  }

  if (!bestPixels || bestCount === 0) {
    throw new Error('No foreground object detected. Try increasing --threshold (e.g. 248).');
  }

  const fg = new Uint8Array(totalPixels);
  let minX = W, maxX = 0, minY = H, maxY = 0;
  let sumX = 0, sumY = 0;

  for (let i = 0; i < bestCount; i++) {
    const idx = bestPixels[i];
    fg[idx] = 1;
    const x = idx % W;
    const y = (idx - x) / W;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    sumX += x;
    sumY += y;
  }

  // 3. Zero alpha for all non-foreground pixels + soft anti-aliased edge despill (2px boundary)
  const featherLow = Math.max(0, args.threshold - args.feather);
  const featherSpan = Math.max(1, args.threshold - featherLow);

  for (let i = 0; i < totalPixels; i++) {
    const off = i * 4;
    if (!fg[i]) {
      rgba[off] = 0;
      rgba[off + 1] = 0;
      rgba[off + 2] = 0;
      rgba[off + 3] = 0;
      continue;
    }

    // Check if pixel is within 2px of background for smooth white-fringe decontamination
    const x = i % W;
    const y = (i - x) / W;
    let nearBg = false;
    for (let dy = -2; dy <= 2 && !nearBg; dy++) {
      const ny = y + dy;
      if (ny < 0 || ny >= H) { nearBg = true; break; }
      for (let dx = -2; dx <= 2; dx++) {
        const nx = x + dx;
        if (nx < 0 || nx >= W || !fg[ny * W + nx]) {
          nearBg = true;
          break;
        }
      }
    }

    if (nearBg) {
      const r = rgba[off];
      const g = rgba[off + 1];
      const b = rgba[off + 2];
      const minC = r < g ? (r < b ? r : b) : (g < b ? g : b);
      const maxC = r > g ? (r > b ? r : b) : (g > b ? g : b);
      if (minC > featherLow && (maxC - minC) <= args.chroma + 18) {
        const t = Math.min(1, Math.max(0, (args.threshold - minC) / featherSpan));
        const alpha = Math.max(0.05, t);
        // Unpremultiply white halo: C_true = (C_obs - 255*(1 - alpha)) / alpha
        rgba[off] = Math.max(0, Math.min(255, Math.round((r - 255 * (1 - alpha)) / alpha)));
        rgba[off + 1] = Math.max(0, Math.min(255, Math.round((g - 255 * (1 - alpha)) / alpha)));
        rgba[off + 2] = Math.max(0, Math.min(255, Math.round((b - 255 * (1 - alpha)) / alpha)));
        rgba[off + 3] = Math.round(rgba[off + 3] * alpha);
      }
    }
  }

  // 4. Framing: either pixel-accurate circular centering or tight crop
  let outW, outH, outBuf;
  let reportMeta = {};

  if (args.circular) {
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const rx = (maxX - minX) / 2;
    const ry = (maxY - minY) / 2;
    const radius = Math.max(rx, ry);
    const holeR = args.centerHoleRatio > 0 ? radius * args.centerHoleRatio : 0;

    // Punch perfectly centered anti-aliased spindle hole if requested
    if (holeR > 0) {
      const hMinX = Math.max(0, Math.floor(cx - holeR - 2));
      const hMaxX = Math.min(W - 1, Math.ceil(cx + holeR + 2));
      const hMinY = Math.max(0, Math.floor(cy - holeR - 2));
      const hMaxY = Math.min(H - 1, Math.ceil(cy + holeR + 2));
      for (let y = hMinY; y <= hMaxY; y++) {
        for (let x = hMinX; x <= hMaxX; x++) {
          const dist = Math.hypot(x - cx, y - cy);
          const off = (y * W + x) * 4;
          if (dist <= holeR - 0.75) {
            rgba[off] = 0;
            rgba[off + 1] = 0;
            rgba[off + 2] = 0;
            rgba[off + 3] = 0;
          } else if (dist < holeR + 0.75) {
            const k = (dist - (holeR - 0.75)) / 1.5;
            rgba[off + 3] = Math.round(rgba[off + 3] * k);
          }
        }
      }
    }

    const halfCanvas = Math.ceil(radius * (1 + args.pad));
    const side = halfCanvas * 2;
    outW = side;
    outH = side;
    outBuf = Buffer.alloc(outW * outH * 4);

    const srcOriginX = Math.round(cx - halfCanvas);
    const srcOriginY = Math.round(cy - halfCanvas);

    for (let dy = 0; dy < outH; dy++) {
      const sy = srcOriginY + dy;
      if (sy < 0 || sy >= H) continue;
      for (let dx = 0; dx < outW; dx++) {
        const sx = srcOriginX + dx;
        if (sx < 0 || sx >= W) continue;
        const sOff = (sy * W + sx) * 4;
        const dOff = (dy * outW + dx) * 4;
        outBuf[dOff] = rgba[sOff];
        outBuf[dOff + 1] = rgba[sOff + 1];
        outBuf[dOff + 2] = rgba[sOff + 2];
        outBuf[dOff + 3] = rgba[sOff + 3];
      }
    }

    reportMeta = {
      mode: 'circular',
      centroid: { x: Number(cx.toFixed(2)), y: Number(cy.toFixed(2)) },
      radiusPx: Number(radius.toFixed(2)),
      centerHoleRadiusPx: Number(holeR.toFixed(2)),
    };
  } else {
    const objW = maxX - minX + 1;
    const objH = maxY - minY + 1;
    const padPx = Math.max(2, Math.round(Math.max(objW, objH) * args.pad));
    outW = objW + padPx * 2;
    outH = objH + padPx * 2;
    outBuf = Buffer.alloc(outW * outH * 4);

    for (let dy = 0; dy < objH; dy++) {
      const sy = minY + dy;
      for (let dx = 0; dx < objW; dx++) {
        const sx = minX + dx;
        const sOff = (sy * W + sx) * 4;
        const dOff = ((dy + padPx) * outW + (dx + padPx)) * 4;
        outBuf[dOff] = rgba[sOff];
        outBuf[dOff + 1] = rgba[sOff + 1];
        outBuf[dOff + 2] = rgba[sOff + 2];
        outBuf[dOff + 3] = rgba[sOff + 3];
      }
    }

    reportMeta = {
      mode: 'tight-crop',
      boundingBox: { minX, minY, maxX, maxY, width: objW, height: objH },
      centroid: {
        x: Number((sumX / bestCount).toFixed(2)),
        y: Number((sumY / bestCount).toFixed(2)),
      },
    };
  }

  // 5. Resize & encode RGBA WebP (or PNG) via ffmpeg using temp raw file (avoids pipe deadlocks on large images)
  fs.mkdirSync(path.dirname(args.output), { recursive: true });
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cutout-white-bg-'));
  const tmpRaw = path.join(tmpDir, 'frame.rgba');
  try {
    fs.writeFileSync(tmpRaw, outBuf);
    const scaleFilter = args.size > 0
      ? `scale='min(${args.size},iw)':'min(${args.size},ih)':force_original_aspect_ratio=decrease:flags=lanczos`
      : 'null';

    const ext = path.extname(args.output).toLowerCase();
    const ffmpegArgs = [
      '-v', 'error',
      '-y',
      '-f', 'rawvideo',
      '-pix_fmt', 'rgba',
      '-s', `${outW}x${outH}`,
      '-i', tmpRaw,
      '-vf', scaleFilter,
    ];

    if (ext === '.png') {
      ffmpegArgs.push('-c:v', 'png', '-pix_fmt', 'rgba', args.output);
    } else {
      ffmpegArgs.push(
        '-c:v', 'libwebp',
        '-pix_fmt', args.lossless ? 'bgra' : 'yuva420p',
        '-compression_level', '6',
        '-lossless', args.lossless ? '1' : '0',
        '-quality', String(args.quality),
        args.output,
      );
    }

    runOrThrow('ffmpeg', ffmpegArgs);
  } finally {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      // ignore cleanup error
    }
  }

  const outDims = probeDimensions(args.output);
  const stats = fs.statSync(args.output);

  console.log(JSON.stringify({
    ok: true,
    input: args.input,
    output: args.output,
    sourceDimensions: { width: W, height: H },
    outputDimensions: outDims,
    foregroundPixels: bestCount,
    outputBytes: stats.size,
    outputKB: Number((stats.size / 1024).toFixed(2)),
    ...reportMeta,
  }, null, 2));
}

try {
  main();
} catch (err) {
  console.error(`[cutout-white-bg] Error: ${err.message}`);
  process.exit(1);
}
