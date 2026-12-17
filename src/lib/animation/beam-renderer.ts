/**
 * Cosmic connection renderer.
 *
 * Draws in the couple stage's viewBox space (1000 × 620) so every effect is
 * anchored to the characters' actual eyes / chests at any viewport size.
 *
 * Layers:
 *  - gaze beam: luminous gradient line between locked eyes, flowing highlights
 *  - chest stream: repeating particle flow from his heart toward hers
 *  - eye-born hearts: slow, asymmetric hand-drawn hearts with nebula light
 *  - effect skin: nebula glow / star particles / soft plasma / fine filaments
 *
 * Animation presets (stream / orbit / pulse / drift) change particle behavior;
 * effect presets change the drawing language. All additive, all capped.
 */

import type { BeamConfig } from "@/lib/config/creation";
import { mixHex, hexToRgbString, parseHex } from "@/lib/config/design-tokens";

export const STAGE_W = 1000;
export const STAGE_H = 620;

export interface BeamAnchors {
  maleEye: { x: number; y: number };
  femaleEye: { x: number; y: number };
  maleChest: { x: number; y: number };
  femaleChest: { x: number; y: number };
  gaze: number;      // 0..1 connection intensity
  embrace: number;   // 0..1
  danceBlend: number;
}

interface Particle {
  x: number; y: number;
  t: number; life: number;
  size: number; seed: number;
  angle: number; speed: number;
  colorT: number;
}

interface Heart {
  x: number; y: number;
  vx: number; vy: number;
  age: number; life: number;
  scale: number; rot: number; seed: number;
}

/* Lazily constructed — Path2D does not exist during SSR prerender. */
let heartPath: Path2D | null = null;
function getHeartPath(): Path2D {
  if (!heartPath) {
    heartPath = new Path2D(
      "M0 0.62 C-0.1 0.38 -0.34 0.26 -0.36 0.02 C-0.37 -0.16 -0.24 -0.26 -0.12 -0.22 " +
      "C-0.04 -0.19 0 -0.12 0.02 -0.06 C0.06 -0.22 0.2 -0.4 0.4 -0.38 " +
      "C0.6 -0.36 0.66 -0.14 0.56 0.06 C0.46 0.28 0.18 0.44 0 0.62 Z",
    );
  }
  return heartPath;
}

function qpoint(ax: number, ay: number, cx: number, cy: number, bx: number, by: number, t: number) {
  const s = 1 - t;
  return {
    x: s * s * ax + 2 * s * t * cx + t * t * bx,
    y: s * s * ay + 2 * s * t * cy + t * t * by,
  };
}

function heartbeat(t: number): number {
  const p = t % 1.9;
  return Math.pow(Math.max(0, Math.sin(p * 3.3)), 8) + 0.55 * Math.pow(Math.max(0, Math.sin(p * 3.3 - 0.85)), 8);
}

export interface BeamRenderer {
  setConfig(beam: BeamConfig): void;
  setQuality(mobile: boolean): void;
  resize(cssW: number, cssH: number, dpr: number): void;
  draw(timeMs: number, dtMs: number, a: BeamAnchors, still: boolean): void;
  destroy(): void;
}

export function createBeamRenderer(canvas: HTMLCanvasElement): BeamRenderer {
  const ctx = canvas.getContext("2d");
  let cfg: BeamConfig | null = null;
  let W = 0, H = 0, DPR = 1, SCALE = 1;
  let mobile = false;
  let particles: Particle[] = [];
  let hearts: Heart[] = [];
  let emitAcc = 0;
  let heartTimer = 1.2;
  let seededStill = false;
  const sprites = new Map<string, HTMLCanvasElement>();

  function sprite(kind: "dot" | "star", color: string): HTMLCanvasElement {
    const key = kind + color;
    let s = sprites.get(key);
    if (s) return s;
    s = document.createElement("canvas");
    s.width = 48; s.height = 48;
    const c = s.getContext("2d")!;
    const [r, g, b] = parseHex(color) ?? [255, 255, 255];
    if (kind === "dot") {
      const grad = c.createRadialGradient(24, 24, 0, 24, 24, 24);
      grad.addColorStop(0, "rgba(255,244,248,0.95)");
      grad.addColorStop(0.25, `rgba(${r},${g},${b},0.8)`);
      grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
      c.fillStyle = grad;
      c.fillRect(0, 0, 48, 48);
    } else {
      c.strokeStyle = `rgba(${r},${g},${b},0.9)`;
      c.shadowColor = `rgba(${r},${g},${b},0.9)`;
      c.shadowBlur = 6;
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(24, 6); c.lineTo(24, 42);
      c.moveTo(6, 24); c.lineTo(42, 24);
      c.stroke();
      const grad = c.createRadialGradient(24, 24, 0, 24, 24, 10);
      grad.addColorStop(0, "rgba(255,246,250,1)");
      grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
      c.fillStyle = grad;
      c.fillRect(12, 12, 24, 24);
    }
    sprites.set(key, s);
    return s;
  }

  function chestPath(a: BeamAnchors, time: number) {
    const mx = (a.maleChest.x + a.femaleChest.x) / 2;
    const my = (a.maleChest.y + a.femaleChest.y) / 2;
    const dx = a.femaleChest.x - a.maleChest.x;
    const dy = a.femaleChest.y - a.maleChest.y;
    const len = Math.hypot(dx, dy) || 1;
    const px = -dy / len, py = dx / len;
    const bow = -(34 + 12 * Math.sin(time * 0.0004));
    return { cx: mx + px * bow, cy: my + py * bow, px, py, len, mx, my };
  }

  function spawnParticle(a: BeamAnchors, time: number) {
    if (!cfg) return;
    const seed = Math.random();
    const path = chestPath(a, time);
    const p: Particle = {
      x: a.maleChest.x, y: a.maleChest.y,
      t: 0, life: 1, size: 2 + Math.random() * 2.6,
      seed, angle: Math.random() * Math.PI * 2,
      speed: 0.32 + Math.random() * 0.22,
      colorT: Math.random(),
    };
    switch (cfg.animation) {
      case "stream":
        p.life = 2.4 + Math.random() * 0.8;
        break;
      case "orbit":
        p.life = 4.5 + Math.random() * 2;
        p.speed = (0.5 + Math.random() * 0.5) * (Math.random() > 0.5 ? 1 : -1);
        p.t = 0.35 + Math.random() * 0.4; // ring radius factor
        break;
      case "pulse":
        p.life = 3.2 + Math.random() * 1;
        p.speed = 0.22 + Math.random() * 0.14;
        p.size = 2.6 + Math.random() * 3;
        break;
      case "drift":
        p.life = 5 + Math.random() * 3;
        p.t = Math.random();
        p.speed = 0.05 + Math.random() * 0.08;
        {
          const q = qpoint(a.maleChest.x, a.maleChest.y, path.cx, path.cy, a.femaleChest.x, a.femaleChest.y, p.t);
          p.x = q.x + (Math.random() - 0.5) * 60;
          p.y = q.y + (Math.random() - 0.5) * 60;
        }
        break;
    }
    particles.push(p);
  }

  function spawnHeart(a: BeamAnchors) {
    const t = 0.3 + Math.random() * 0.4;
    const x = a.maleEye.x + (a.femaleEye.x - a.maleEye.x) * t;
    const y = a.maleEye.y + (a.femaleEye.y - a.maleEye.y) * t - 6 - Math.random() * 10;
    hearts.push({
      x, y,
      vx: (Math.random() - 0.5) * 4,
      vy: -7 - Math.random() * 5,
      age: 0, life: 6 + Math.random() * 2.5,
      scale: 9 + Math.random() * 9,
      rot: -0.22 + Math.random() * 0.3,
      seed: Math.random() * 10,
    });
  }

  function drawHeart(h: Heart, alpha: number, time: number) {
    if (!ctx || !cfg) return;
    const wob = Math.sin(time * 0.0012 + h.seed) * 0.08;
    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.rotate(h.rot + wob);
    ctx.scale(h.scale, h.scale);
    ctx.globalAlpha = alpha;
    const grad = ctx.createRadialGradient(0.16, -0.14, 0.02, 0.05, 0, 0.85);
    grad.addColorStop(0, "rgba(255,240,244,0.98)");
    grad.addColorStop(0.34, cfg.primaryColor);
    grad.addColorStop(0.78, cfg.secondaryColor);
    grad.addColorStop(1, hexToRgbString(cfg.secondaryColor, 0.12));
    ctx.shadowColor = hexToRgbString(cfg.secondaryColor, 0.85);
    ctx.shadowBlur = 14;
    ctx.fillStyle = grad;
    const path = getHeartPath();
    ctx.fill(path);
    ctx.shadowBlur = 0;
    ctx.lineWidth = 0.035;
    ctx.strokeStyle = hexToRgbString(cfg.secondaryColor, 0.55);
    ctx.stroke(path);
    ctx.restore();
    // orbiting star sparkles
    for (let k = 0; k < 2; k++) {
      const ang = time * 0.0016 + h.seed + k * Math.PI;
      const sx = h.x + Math.cos(ang) * h.scale * 1.15;
      const sy = h.y + Math.sin(ang) * h.scale * 0.8;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(time * 0.003 + h.seed + k * 2));
      ctx.globalAlpha = alpha * tw * 0.8;
      const s = sprite("star", k === 0 ? cfg.primaryColor : cfg.secondaryColor);
      const sz = 5 + 3 * tw;
      ctx.drawImage(s, sx - sz / 2, sy - sz / 2, sz, sz);
    }
    ctx.globalAlpha = 1;
  }

  function drawEffectSkin(a: BeamAnchors, time: number, intensity: number) {
    if (!ctx || !cfg || intensity <= 0.02) return;
    const path = chestPath(a, time);
    const A = a.maleChest, B = a.femaleChest;
    switch (cfg.effect) {
      case "nebula": {
        const blobs = mobile ? 2 : 3;
        for (let k = 0; k < blobs; k++) {
          const t = 0.25 + (k / Math.max(1, blobs - 1)) * 0.5;
          const q = qpoint(A.x, A.y, path.cx, path.cy, B.x, B.y, t);
          const wob = Math.sin(time * 0.00035 + k * 2.4) * 16;
          const R = 52 + 26 * Math.sin(time * 0.0005 + k * 1.7) + path.len * 0.12;
          const color = k % 2 === 0 ? cfg.primaryColor : cfg.secondaryColor;
          const grad = ctx.createRadialGradient(q.x + wob, q.y - 10, 0, q.x + wob, q.y - 10, R);
          grad.addColorStop(0, hexToRgbString(color, 0.14 * intensity));
          grad.addColorStop(1, hexToRgbString(color, 0));
          ctx.fillStyle = grad;
          ctx.fillRect(q.x + wob - R, q.y - 10 - R, R * 2, R * 2);
        }
        break;
      }
      case "plasma": {
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          for (let s = 0; s <= 24; s++) {
            const t = s / 24;
            const q = qpoint(A.x, A.y, path.cx, path.cy, B.x, B.y, t);
            const env = 4 * t * (1 - t);
            const off = Math.sin(time * 0.0011 * (1 + k * 0.3) + t * 9 + k * 2.1) * (10 + k * 7) * env;
            const x = q.x + path.px * off, y = q.y + path.py * off;
            if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          const grad = ctx.createLinearGradient(A.x, A.y, B.x, B.y);
          grad.addColorStop(0, hexToRgbString(cfg.primaryColor, 0.3 * intensity));
          grad.addColorStop(0.5, hexToRgbString(mixHex(cfg.primaryColor, cfg.secondaryColor, 0.5), 0.22 * intensity));
          grad.addColorStop(1, hexToRgbString(cfg.secondaryColor, 0.3 * intensity));
          ctx.strokeStyle = grad;
          ctx.lineWidth = 5.5 - k * 1.6;
          ctx.lineCap = "round";
          ctx.stroke();
        }
        break;
      }
      case "filaments": {
        for (let k = 0; k < 6; k++) {
          const off = Math.sin(time * 0.0006 + k * 1.3) * 26 + (k - 2.5) * 9;
          const cx = path.mx + path.px * off, cy = path.my + path.py * off;
          const color = mixHex(cfg.primaryColor, cfg.secondaryColor, k / 5);
          ctx.beginPath();
          ctx.moveTo(A.x, A.y);
          ctx.quadraticCurveTo(cx, cy, B.x, B.y);
          ctx.strokeStyle = hexToRgbString(color, 0.2 * intensity);
          ctx.lineWidth = 0.8;
          ctx.stroke();
          const phase = ((time * 0.00025 + k * 0.17) % 1 + 1) % 1;
          const q = qpoint(A.x, A.y, cx, cy, B.x, B.y, phase);
          ctx.globalAlpha = intensity * 0.85;
          const s = sprite("dot", color);
          ctx.drawImage(s, q.x - 4, q.y - 4, 8, 8);
          ctx.globalAlpha = 1;
        }
        break;
      }
      case "stars": {
        const n = mobile ? 5 : 9;
        for (let k = 0; k < n; k++) {
          const t = ((k / n) + time * 0.00004) % 1;
          const q = qpoint(A.x, A.y, path.cx, path.cy, B.x, B.y, t);
          const off = Math.sin(k * 7.3) * 34;
          const tw = 0.3 + 0.7 * Math.abs(Math.sin(time * 0.0022 + k * 1.9));
          ctx.globalAlpha = intensity * tw * 0.75;
          const color = k % 2 === 0 ? cfg.secondaryColor : mixHex(cfg.primaryColor, "#FFF0F4", 0.5);
          const s = sprite("star", color);
          const sz = 6 + 7 * tw;
          ctx.drawImage(s, q.x + path.px * off - sz / 2, q.y + path.py * off - sz / 2, sz, sz);
        }
        ctx.globalAlpha = 1;
        break;
      }
    }
  }

  return {
    setConfig(beam) {
      const changed =
        !cfg || cfg.primaryColor !== beam.primaryColor || cfg.secondaryColor !== beam.secondaryColor;
      cfg = { ...beam };
      if (changed) sprites.clear();
      seededStill = false;
    },
    setQuality(isMobile) {
      mobile = isMobile;
    },
    resize(cssW, cssH, dpr) {
      W = cssW; H = cssH; DPR = dpr;
      SCALE = cssW / STAGE_W;
      canvas.width = Math.max(1, Math.round(cssW * dpr));
      canvas.height = Math.max(1, Math.round(cssH * dpr));
      canvas.style.width = cssW + "px";
      canvas.style.height = cssH + "px";
      seededStill = false;
    },
    draw(timeMs, dtMs, a, still) {
      if (!ctx || !cfg || W === 0) return;
      const dt = Math.min(0.05, dtMs / 1000);
      const time = still ? 4200 : timeMs;
      ctx.setTransform(DPR * SCALE, 0, 0, DPR * SCALE, 0, 0);
      ctx.clearRect(0, 0, STAGE_W, STAGE_H);

      const calm = 1 - a.embrace * 0.55;
      const intensity = a.gaze * Math.max(0.4, calm);
      if (intensity <= 0.01 && a.danceBlend <= 0.01) {
        particles = [];
        hearts = [];
        return;
      }

      ctx.globalCompositeOperation = "lighter";

      /* gaze beam — a soft bowed filament, never a hard laser */
      const beamAlpha = a.gaze * (1 - a.embrace * 0.8);
      if (beamAlpha > 0.02) {
        const { maleEye: M, femaleEye: F } = a;
        const bx = (M.x + F.x) / 2, by = (M.y + F.y) / 2 - 12;
        const grad = ctx.createLinearGradient(M.x, M.y, F.x, F.y);
        grad.addColorStop(0, hexToRgbString(cfg.primaryColor, 0.4 * beamAlpha));
        grad.addColorStop(0.5, hexToRgbString(mixHex(cfg.primaryColor, cfg.secondaryColor, 0.5), 0.3 * beamAlpha));
        grad.addColorStop(1, hexToRgbString(cfg.secondaryColor, 0.4 * beamAlpha));
        ctx.lineCap = "round";
        // wide ethereal underlay
        ctx.strokeStyle = grad;
        ctx.lineWidth = 6;
        ctx.globalAlpha = 0.28;
        ctx.beginPath();
        ctx.moveTo(M.x, M.y);
        ctx.quadraticCurveTo(bx, by, F.x, F.y);
        ctx.stroke();
        // fine core
        ctx.globalAlpha = 1;
        ctx.lineWidth = 1.3 + 0.4 * Math.sin(time * 0.002);
        ctx.beginPath();
        ctx.moveTo(M.x, M.y);
        ctx.quadraticCurveTo(bx, by, F.x, F.y);
        ctx.stroke();
        // flowing highlights
        for (let k = 0; k < 2; k++) {
          const phase = ((time * 0.00035 + k * 0.5) % 1 + 1) % 1;
          const q = qpoint(M.x, M.y, bx, by, F.x, F.y, phase);
          ctx.globalAlpha = beamAlpha * 0.9;
          const s = sprite("dot", k === 0 ? cfg.primaryColor : cfg.secondaryColor);
          ctx.drawImage(s, q.x - 5, q.y - 5, 10, 10);
          ctx.globalAlpha = 1;
        }
      }

      /* effect skin under particles */
      drawEffectSkin(a, time, intensity);

      /* chest stream particles */
      const maxParticles = mobile ? 60 : 140;
      if (!still) {
        let rate = 0;
        switch (cfg.animation) {
          case "stream": rate = 15 * intensity; break;
          case "orbit": rate = 11 * intensity; break;
          case "pulse": rate = 34 * intensity * heartbeat(time * 0.001); break;
          case "drift": rate = 7 * intensity; break;
        }
        emitAcc += rate * dt;
        while (emitAcc >= 1 && particles.length < maxParticles) {
          emitAcc -= 1;
          spawnParticle(a, time);
        }
        if (emitAcc > 4) emitAcc = 0;
      } else if (!seededStill) {
        seededStill = true;
        particles = [];
        for (let k = 0; k < (mobile ? 12 : 22); k++) {
          spawnParticle(a, time);
          const p = particles[particles.length - 1];
          if (cfg.animation !== "orbit") p.t = (k + 0.5) / (mobile ? 12 : 22);
        }
        hearts = [];
        for (let k = 0; k < 3; k++) {
          spawnHeart(a);
          const h = hearts[hearts.length - 1];
          h.age = h.life * (0.25 + k * 0.2);
          h.y -= 14 * k;
        }
      }

      const path = chestPath(a, time);
      const A = a.maleChest, B = a.femaleChest;
      const next: Particle[] = [];
      for (const p of particles) {
        if (!still) p.t += (cfg.animation === "orbit" ? 0 : p.speed * dt / (p.life * 0.42));
        let x = p.x, y = p.y;
        let alpha = 1;
        switch (cfg.animation) {
          case "stream": {
            const q = qpoint(A.x, A.y, path.cx, path.cy, B.x, B.y, Math.min(1, p.t));
            const wob = Math.sin(p.t * 14 + p.seed * 9) * 7 * (1 - p.t * 0.4);
            x = q.x + path.px * wob;
            y = q.y + path.py * wob;
            alpha = Math.sin(Math.min(1, p.t) * Math.PI);
            if (p.t >= 1) continue;
            break;
          }
          case "orbit": {
            if (!still) p.angle += p.speed * dt * 2.2;
            const rx = path.len * 0.5 * p.t + 14;
            const ry = rx * 0.36;
            const ca = Math.cos(p.angle), sa = Math.sin(p.angle);
            const ux = (B.x - A.x) / path.len, uy = (B.y - A.y) / path.len;
            x = path.mx + ux * ca * rx + path.px * sa * ry;
            y = path.my + uy * ca * rx + path.py * sa * ry;
            p.life -= still ? 0 : dt;
            alpha = Math.min(1, p.life) * (0.5 + 0.5 * Math.abs(sa));
            if (p.life <= 0) continue;
            break;
          }
          case "pulse": {
            const q = qpoint(A.x, A.y, path.cx, path.cy, B.x, B.y, Math.min(1, p.t));
            const wob = Math.sin(p.t * 8 + p.seed * 12) * 10;
            x = q.x + path.px * wob;
            y = q.y + path.py * wob;
            alpha = Math.sin(Math.min(1, p.t) * Math.PI) * (0.55 + 0.45 * heartbeat(time * 0.001));
            if (p.t >= 1) continue;
            break;
          }
          case "drift": {
            if (!still) {
              p.x += Math.sin(time * 0.0006 + p.seed * 20) * 12 * dt;
              p.y += (Math.cos(time * 0.0005 + p.seed * 14) * 10 - 6) * dt;
              p.life -= dt;
            }
            x = p.x; y = p.y;
            alpha = Math.min(1, p.life) * 0.8;
            if (p.life <= 0) continue;
            break;
          }
        }
        const color = mixHex(cfg.primaryColor, cfg.secondaryColor, p.colorT);
        const kind = cfg.effect === "stars" ? "star" : "dot";
        const s = sprite(kind, color);
        const sz = p.size * (kind === "star" ? 4 : 3.6);
        ctx.globalAlpha = Math.max(0, alpha) * intensity;
        ctx.drawImage(s, x - sz / 2, y - sz / 2, sz, sz);
        next.push(p);
      }
      particles = next;
      ctx.globalAlpha = 1;

      /* eye-born hearts */
      const maxHearts = mobile ? 4 : 7;
      if (!still) {
        heartTimer -= dt;
        if (heartTimer <= 0 && a.gaze > 0.25 && hearts.length < maxHearts) {
          spawnHeart(a);
          heartTimer = 1.2 + Math.random() * 1.1;
        }
      }
      const liveHearts: Heart[] = [];
      for (const h of hearts) {
        if (!still) {
          h.age += dt;
          h.x += (h.vx + Math.sin(time * 0.001 + h.seed) * 3) * dt;
          h.y += h.vy * dt;
          h.vy *= 1 - 0.06 * dt;
        }
        const lifeT = h.age / h.life;
        if (lifeT >= 1) continue;
        const alpha = Math.sin(Math.min(1, lifeT) * Math.PI) * Math.min(1, a.gaze * 1.4);
        drawHeart(h, alpha * 0.95, time);
        liveHearts.push(h);
      }
      hearts = liveHearts;

      /* warm glow at his heart — the source */
      const pulse = 0.6 + 0.4 * (cfg.animation === "pulse" ? heartbeat(time * 0.001) : 0.5 + 0.5 * Math.sin(time * 0.0024));
      const hg = ctx.createRadialGradient(A.x, A.y, 0, A.x, A.y, 26);
      hg.addColorStop(0, hexToRgbString(cfg.primaryColor, 0.5 * intensity * pulse));
      hg.addColorStop(1, hexToRgbString(cfg.primaryColor, 0));
      ctx.fillStyle = hg;
      ctx.fillRect(A.x - 26, A.y - 26, 52, 52);

      ctx.globalCompositeOperation = "source-over";
    },
    destroy() {
      particles = [];
      hearts = [];
      sprites.clear();
      cfg = null;
    },
  };
}

