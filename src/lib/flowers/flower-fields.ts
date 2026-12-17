/**
 * ASCII flower renderer.
 *
 * Flowers are genuine glyph fields: each cell of a character grid samples a
 * procedural polar field (petal envelopes, spirals, crinkle, stamens) and is
 * drawn as a monospace glyph whose choice encodes density and whose color
 * encodes edge / core light. The field rotates in polar space while glyphs
 * stay upright — the flower turns slowly around its own axis and the ASCII
 * texture stays legible.
 *
 * Rendering uses a pre-baked sprite atlas (glyph × color level) so a frame is
 * a few thousand drawImage calls with zero per-frame text rasterization.
 */

import type { FlowerConfig, FlowerType } from "@/lib/config/creation";
import { mixHex, parseHex, hexToRgbString } from "@/lib/config/design-tokens";

const RAMPS: Record<FlowerType, string[]> = {
  pomegranate: ["·", ".", ":", ";", "+", "*", "x", "#", "@"],
  rose: [".", "·", ":", "~", ";", "*", "o", "#", "@"],
  lotus: [".", "·", ":", ";", "+", "*", "o", "#", "@"],
  chrysanthemum: ["·", ".", ":", ";", "!", "*", "+", "#", "@"],
};

const LEVELS = 16;

interface FieldSample {
  d: number; // density 0..1 → glyph weight
  e: number; // edge light 0..1 → secondary color
  c: number; // core light 0..1
}

function hash2(i: number, j: number): number {
  let h = (i * 374761393 + j * 668265263) | 0;
  h = (h ^ (h >> 13)) * 1274126177;
  h = h ^ (h >> 16);
  return ((h >>> 0) % 1000) / 1000;
}

function smoothstep(a: number, b: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

const TAU = Math.PI * 2;

/* ------------------------------------------------------------------ */
/* Procedural fields — r in [0,1], phi already rotated                 */
/* ------------------------------------------------------------------ */

function pomegranateField(r: number, phi: number, i: number, j: number): FieldSample {
  let d = 0, e = 0, c = 0;
  const a3 = phi * 3; // 6 crinkled petals
  const petal = Math.pow(Math.abs(Math.cos(a3)), 0.6);
  const crinkle = 0.87 + 0.13 * Math.sin(phi * 18 + r * 11) * Math.sin(phi * 37 + 2.1);
  const edgeR = 0.97 * petal * crinkle;
  if (r < edgeR && edgeR > 0.02) {
    const crease = 0.5 + 0.5 * Math.sin(phi * 18 + Math.sin(r * 9) * 1.6);
    d = 0.3 + 0.4 * (1 - r / edgeR) + 0.24 * crease;
    e = smoothstep(0.11, 0.0, edgeR - r) * 0.9;
  }
  // pointed sepals peeking between petals (the pomegranate calyx)
  const sepalPhase = Math.abs(Math.sin(a3));
  if (sepalPhase > 0.962 && r < 0.68) {
    const t = (sepalPhase - 0.962) / 0.038;
    const len = 0.68 * (0.4 + 0.6 * t);
    if (r < len) {
      d = Math.max(d, 0.42 + 0.3 * t);
      e = Math.max(e, 0.25 * t);
    }
  }
  // fiery stamen cluster
  if (r < 0.2) {
    const dot = hash2(i, j);
    const spike = dot > 0.42 ? 0.62 + 0.38 * dot : 0.3;
    d = Math.max(d, spike * (1 - r * 2.2));
    c = Math.max(c, 1 - r / 0.2);
    e = Math.max(e, 0.5 * (1 - r / 0.2));
  }
  return { d, e, c };
}

function roseField(r: number, phi: number): FieldSample {
  let d = 0, e = 0, c = 0;
  const R = 0.97 * (1 + 0.045 * Math.cos(phi * 5 + 0.7));
  if (r < R) {
    const spiral = 0.5 + 0.5 * Math.cos(phi + Math.log(r + 0.045) * 6.4);
    const ridge = Math.pow(spiral, 2.4);
    d = 0.32 + 0.36 * ridge + 0.18 * (1 - r);
    e = Math.pow(spiral, 7) * 0.85;
    e = Math.max(e, smoothstep(0.06, 0.0, R - r) * 0.8);
    if (r < 0.13) {
      d = 0.95;
      c = 1 - r / 0.13;
      e = Math.max(e, 0.35);
    }
  }
  return { d, e, c };
}

function lotusField(r: number, phi: number, i: number, j: number): FieldSample {
  let d = 0, e = 0, c = 0;
  const outer = Math.pow(Math.abs(Math.cos(phi * 4)), 1.7);
  const inner = Math.pow(Math.abs(Math.sin(phi * 4)), 1.7);
  const R1 = 0.98 * outer;
  const R2 = 0.66 * inner;
  if (r < R1 && R1 > 0.02) {
    d = 0.3 + 0.38 * (1 - r / R1);
    // midrib light along each petal spine
    const mid = Math.pow(Math.abs(Math.cos(phi * 4)), 24);
    e = Math.max(smoothstep(0.09, 0, R1 - r) * 0.7, mid * 0.55);
  }
  if (r < R2 && R2 > 0.02) {
    d = Math.max(d, 0.5 + 0.4 * (1 - r / R2));
    const mid2 = Math.pow(Math.abs(Math.sin(phi * 4)), 24);
    e = Math.max(e, 0.45 + mid2 * 0.4);
  }
  if (r < 0.1) {
    const dot = hash2(i, j);
    d = Math.max(d, 0.7 + 0.3 * dot);
    c = 1 - r / 0.1;
    e = Math.max(e, 0.6);
  }
  return { d, e, c };
}

function chrysanthemumField(r: number, phi: number, i: number, j: number): FieldSample {
  let d = 0, e = 0, c = 0;
  const rays = 26;
  const slot = ((phi / TAU + 0.5) % 1 + 1) % 1 * rays;
  const idx = Math.floor(slot);
  const local = slot - idx - 0.5;
  const len = 0.7 + 0.3 * hash2(idx, 7);
  const width = smoothstep(0.4, 0.16, Math.abs(local));
  if (width > 0.02) {
    const R = len * (1 - 0.25 * Math.abs(local));
    if (r < R) {
      d = width * (0.4 + 0.42 * (1 - r / R));
      e = width * smoothstep(0.14, 0, R - r) * 0.95;
    }
  }
  if (r < 0.16) {
    const dot = hash2(i, j);
    d = Math.max(d, (0.6 + 0.4 * dot) * (1 - r * 2.4));
    c = Math.max(c, 1 - r / 0.16);
    e = Math.max(e, 0.45);
  }
  return { d, e, c };
}

function sampleField(type: FlowerType, r: number, phi: number, i: number, j: number): FieldSample {
  switch (type) {
    case "pomegranate": return pomegranateField(r, phi, i, j);
    case "rose": return roseField(r, phi);
    case "lotus": return lotusField(r, phi, i, j);
    case "chrysanthemum": return chrysanthemumField(r, phi, i, j);
  }
}

/* ------------------------------------------------------------------ */
/* Sprite atlas                                                        */
/* ------------------------------------------------------------------ */

interface Atlas {
  key: string;
  cell: number;
  sprites: HTMLCanvasElement[]; // glyphIndex * LEVELS + colorLevel
}

function buildAtlas(type: FlowerType, primary: string, secondary: string, cell: number, dpr: number): Atlas {
  const ramp = RAMPS[type];
  const sprites: HTMLCanvasElement[] = [];
  const px = Math.max(4, Math.ceil(cell * dpr));
  for (let g = 0; g < ramp.length; g++) {
    for (let l = 0; l < LEVELS; l++) {
      const t = l / (LEVELS - 1);
      const color = mixHex(primary, secondary, t);
      const cv = document.createElement("canvas");
      cv.width = px;
      cv.height = px;
      const c = cv.getContext("2d")!;
      c.scale(dpr, dpr);
      c.font = `${Math.max(4, cell * 0.92)}px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      if (l >= LEVELS - 5) {
        const [r, gg, b] = parseHex(color) ?? [255, 255, 255];
        c.shadowColor = `rgba(${r},${gg},${b},0.85)`;
        c.shadowBlur = cell * 0.42;
      }
      c.fillStyle = color;
      c.fillText(ramp[g], cell / 2, cell / 2 + cell * 0.03);
      sprites.push(cv);
    }
  }
  return { key: `${type}|${primary}|${secondary}|${cell.toFixed(2)}|${dpr}`, cell, sprites };
}

/* ------------------------------------------------------------------ */
/* Renderer                                                            */
/* ------------------------------------------------------------------ */

export interface FlowerDrawOptions {
  fade?: number;      // 0..1 global visibility (scroll recede)
  compact?: boolean;  // preview layout
  still?: boolean;    // reduced motion: fixed rotation, no shimmer
}

export interface FlowerRenderer {
  setFlowers(flowers: FlowerConfig[]): void;
  resize(cssW: number, cssH: number, dpr: number): void;
  draw(timeMs: number, opts?: FlowerDrawOptions): void;
  destroy(): void;
}

export function createFlowerRenderer(canvas: HTMLCanvasElement): FlowerRenderer {
  const ctx = canvas.getContext("2d");
  let flowers: FlowerConfig[] = [];
  let atlases: Atlas[] = [];
  let W = 0, H = 0, DPR = 1;
  let lastDraw = -1;

  // ambient dust glyphs — sparse, slow, very low alpha
  const dust = Array.from({ length: 34 }, (_, k) => ({
    x: hash2(k, 1), y: hash2(k, 2), s: 0.35 + 0.65 * hash2(k, 3),
    ch: ["·", ".", "+", "˙"][k % 4], ph: hash2(k, 4) * TAU,
  }));

  function ensureAtlases(cellSizes: number[]) {
    flowers.forEach((f, idx) => {
      const cell = cellSizes[idx];
      const key = `${f.type}|${f.color}|${f.secondaryColor}|${cell.toFixed(2)}|${DPR}`;
      if (!atlases[idx] || atlases[idx].key !== key) {
        atlases[idx] = buildAtlas(f.type, f.color, f.secondaryColor, cell, DPR);
      }
    });
    atlases.length = flowers.length;
  }

  function drawFlower(
    f: FlowerConfig, atlas: Atlas, cx: number, cy: number, R: number,
    rotation: number, time: number, fade: number, still: boolean,
  ) {
    if (!ctx || fade <= 0.01) return;
    const cell = atlas.cell;
    const ramp = RAMPS[f.type];
    const n = Math.ceil(R / cell);
    const ci = Math.round(cx / cell), cj = Math.round(cy / cell);
    ctx.globalAlpha = fade;
    for (let dj = -n; dj <= n; dj++) {
      const y = (cj + dj) * cell;
      const v = (y - cy) / R;
      for (let di = -n; di <= n; di++) {
        const x = (ci + di) * cell;
        const u = (x - cx) / R;
        const r = Math.sqrt(u * u + v * v);
        if (r > 1.02) continue;
        const phi = Math.atan2(v, u) - rotation;
        const s = sampleField(f.type, r, phi, ci + di, cj + dj);
        const jitter = hash2(ci + di, cj + dj);
        let d = s.d + (jitter - 0.5) * 0.09;
        if (d < 0.1) continue;
        d = Math.min(1, d);
        const g = Math.min(ramp.length - 1, Math.floor(d * ramp.length));
        let mixT = Math.min(1, s.e * 0.9 + s.c * 0.55);
        let level = Math.round(mixT * (LEVELS - 1));
        if (!still) {
          const shimmer = Math.sin(time * 0.0011 + jitter * 12.56);
          if (shimmer > 0.93 && level < LEVELS - 1) level += 1;
        }
        ctx.drawImage(atlas.sprites[g * LEVELS + level], x - cell / 2, y - cell / 2, cell, cell);
      }
    }
    ctx.globalAlpha = 1;
  }

  return {
    setFlowers(next) {
      flowers = next.map((f) => ({ ...f }));
    },
    resize(cssW, cssH, dpr) {
      W = cssW; H = cssH; DPR = dpr;
      canvas.width = Math.max(1, Math.round(cssW * dpr));
      canvas.height = Math.max(1, Math.round(cssH * dpr));
      canvas.style.width = cssW + "px";
      canvas.style.height = cssH + "px";
      atlases = [];
      lastDraw = -1;
    },
    draw(timeMs, opts = {}) {
      if (!ctx || W === 0 || flowers.length === 0) return;
      // ~30fps is plenty for slow rotation; halves the work on every device.
      if (lastDraw >= 0 && timeMs - lastDraw < 32 && !opts.still) return;
      lastDraw = timeMs;
      const fade = opts.fade ?? 1;
      const still = opts.still ?? false;
      const t = still ? 0 : timeMs;

      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (fade <= 0.01) return;

      // ambient dust
      ctx.font = `10px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const p of dust) {
        const drift = still ? 0 : Math.sin(t * 0.00012 + p.ph) * 14;
        const rise = still ? 0 : ((t * 0.004 * p.s) % (H + 40));
        const y = ((p.y * H - rise) % H + H) % H;
        ctx.fillStyle = `rgba(245,237,242,${0.028 + 0.05 * p.s * fade})`;
        ctx.fillText(p.ch, p.x * W + drift, y);
      }

      const minDim = Math.min(W, H);
      const compact = opts.compact ?? false;
      const cellsAcross = compact ? 30 : W < 640 ? 42 : 58;
      const recede = 0.92 + 0.08 * fade;
      const lift = (1 - fade) * minDim * 0.06;

      interface Slot { cx: number; cy: number; R: number; speed: number; phase: number }
      let slots: Slot[];
      if (flowers.length === 1) {
        slots = [{ cx: W * 0.5, cy: H * (compact ? 0.5 : 0.46), R: minDim * 0.34, speed: 0.05, phase: 0.4 }];
      } else if (compact) {
        slots = [
          { cx: W * 0.66, cy: H * 0.34, R: minDim * 0.3, speed: 0.055, phase: 0.4 },
          { cx: W * 0.3, cy: H * 0.68, R: minDim * 0.24, speed: -0.042, phase: 1.7 },
        ];
      } else {
        slots = [
          { cx: W * 0.655, cy: H * 0.345, R: minDim * 0.315, speed: 0.055, phase: 0.4 },
          { cx: W * 0.335, cy: H * 0.66, R: minDim * 0.25, speed: -0.042, phase: 1.7 },
        ];
      }

      const cellSizes = slots.map((s) => Math.max(5, (s.R * 2 * recede) / cellsAcross));
      ensureAtlases(cellSizes);

      flowers.forEach((f, idx) => {
        const s = slots[idx];
        const rotation = still ? s.phase : s.phase + t * 0.001 * s.speed;
        // soft bloom halo — volume without noisy overlays
        const haloR = s.R * 1.3 * recede;
        const halo = ctx.createRadialGradient(s.cx, s.cy - lift, 0, s.cx, s.cy - lift, haloR);
        halo.addColorStop(0, hexToRgbString(f.color, 0.085 * fade));
        halo.addColorStop(0.65, hexToRgbString(f.color, 0.03 * fade));
        halo.addColorStop(1, hexToRgbString(f.color, 0));
        ctx.fillStyle = halo;
        ctx.fillRect(s.cx - haloR, s.cy - lift - haloR, haloR * 2, haloR * 2);
        drawFlower(f, atlases[idx], s.cx, s.cy - lift, s.R * recede, rotation, t, fade, still);
      });
    },
    destroy() {
      atlases = [];
      flowers = [];
    },
  };
}
