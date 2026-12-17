/**
 * CreationConfig — one typed, versioned object shared by the story defaults,
 * the editor, the live preview, share URLs, and community records.
 * Everything is validated at runtime; unknown / invalid values fall back
 * to authored defaults. No user-supplied code, CSS, or HTML is ever accepted.
 */

import { normalizeHex, flowerPalette, beamPalette } from "@/lib/config/design-tokens";

/* ------------------------------------------------------------------ */
/* Option catalogs — stable IDs, never display names                   */
/* ------------------------------------------------------------------ */

export const FLOWER_TYPES = ["pomegranate", "rose", "lotus", "chrysanthemum"] as const;
export type FlowerType = (typeof FLOWER_TYPES)[number];

export const FLOWER_LABELS: Record<FlowerType, string> = {
  pomegranate: "Pomegranate blossom",
  rose: "Burgundy rose",
  lotus: "Night lotus",
  chrysanthemum: "Spider chrysanthemum",
};

export const FLOWER_NOTES: Record<FlowerType, string> = {
  pomegranate: "crinkled crepe petals, fiery stamens",
  rose: "a slow spiral of wine-dark petals",
  lotus: "layered pointed petals, quiet violet",
  chrysanthemum: "fine rays of light around a bright heart",
};

export const BEAM_ANIMATIONS = ["stream", "orbit", "pulse", "drift"] as const;
export type BeamAnimation = (typeof BEAM_ANIMATIONS)[number];

export const BEAM_ANIMATION_LABELS: Record<BeamAnimation, string> = {
  stream: "Flowing stream",
  orbit: "Orbiting",
  pulse: "Heartbeat pulse",
  drift: "Drifting particles",
};

export const BEAM_EFFECTS = ["nebula", "stars", "plasma", "filaments"] as const;
export type BeamEffect = (typeof BEAM_EFFECTS)[number];

export const BEAM_EFFECT_LABELS: Record<BeamEffect, string> = {
  nebula: "Nebula glow",
  stars: "Star particles",
  plasma: "Soft plasma",
  filaments: "Fine filaments",
};

export const DANCE_PRESETS = ["slow-sway", "gentle-waltz", "close-embrace"] as const;
export type DancePreset = (typeof DANCE_PRESETS)[number];

export const DANCE_LABELS: Record<DancePreset, string> = {
  "slow-sway": "Slow sway",
  "gentle-waltz": "Gentle waltz",
  "close-embrace": "Close embrace",
};

export const DANCE_NOTES: Record<DancePreset, string> = {
  "slow-sway": "weight shifting, eyes never leaving",
  "gentle-waltz": "a quiet three-count turn",
  "close-embrace": "almost still, breathing together",
};

/* ------------------------------------------------------------------ */
/* Schema                                                              */
/* ------------------------------------------------------------------ */

export interface FlowerConfig {
  type: FlowerType;
  color: string;
  secondaryColor: string;
}

export interface BeamConfig {
  primaryColor: string;
  secondaryColor: string;
  animation: BeamAnimation;
  effect: BeamEffect;
}

export interface CreationConfig {
  version: 1;
  flowers: FlowerConfig[]; // 1 or 2 entries
  beam: BeamConfig;
  dance: DancePreset;
}

export const DEFAULT_CONFIG: CreationConfig = {
  version: 1,
  flowers: [
    { type: "pomegranate", color: flowerPalette.pomegranate.primary, secondaryColor: flowerPalette.pomegranate.secondary },
    { type: "rose", color: flowerPalette.rose.primary, secondaryColor: flowerPalette.rose.secondary },
  ],
  beam: {
    primaryColor: beamPalette.primary,
    secondaryColor: beamPalette.secondary,
    animation: "stream",
    effect: "nebula",
  },
  dance: "slow-sway",
};

export function cloneConfig(c: CreationConfig): CreationConfig {
  return {
    version: 1,
    flowers: c.flowers.map((f) => ({ ...f })),
    beam: { ...c.beam },
    dance: c.dance,
  };
}

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function pickEnum<T extends string>(v: unknown, options: readonly T[], fallback: T): T {
  return typeof v === "string" && (options as readonly string[]).includes(v) ? (v as T) : fallback;
}

function pickColor(v: unknown, fallback: string): string {
  return typeof v === "string" ? normalizeHex(v) ?? fallback : fallback;
}

/**
 * Coerce unknown input into a valid config. Never throws; unknown fields
 * fall back to defaults so old / malformed share links still open beautifully.
 */
export function sanitizeConfig(input: unknown): CreationConfig {
  if (!isRecord(input) || input.version !== 1) return cloneConfig(DEFAULT_CONFIG);

  const flowers: FlowerConfig[] = [];
  if (Array.isArray(input.flowers)) {
    for (const raw of input.flowers.slice(0, 2)) {
      if (!isRecord(raw)) continue;
      const type = pickEnum(raw.type, FLOWER_TYPES, "pomegranate");
      const pal = flowerPalette[type];
      flowers.push({
        type,
        color: pickColor(raw.color, pal.primary),
        secondaryColor: pickColor(raw.secondaryColor, pal.secondary),
      });
    }
  }
  if (flowers.length === 0) flowers.push({ ...DEFAULT_CONFIG.flowers[0] });

  const beamRaw = isRecord(input.beam) ? input.beam : {};
  const beam: BeamConfig = {
    primaryColor: pickColor(beamRaw.primaryColor, DEFAULT_CONFIG.beam.primaryColor),
    secondaryColor: pickColor(beamRaw.secondaryColor, DEFAULT_CONFIG.beam.secondaryColor),
    animation: pickEnum(beamRaw.animation, BEAM_ANIMATIONS, "stream"),
    effect: pickEnum(beamRaw.effect, BEAM_EFFECTS, "nebula"),
  };

  return {
    version: 1,
    flowers,
    beam,
    dance: pickEnum(input.dance, DANCE_PRESETS, "slow-sway"),
  };
}

/* ------------------------------------------------------------------ */
/* Share encoding — compact, versioned, URL-safe                       */
/* ------------------------------------------------------------------ */

interface CompactConfig {
  v: 1;
  f: Array<[string, string, string]>;
  b: [string, string, string, string];
  d: string;
}

function toCompact(c: CreationConfig): CompactConfig {
  return {
    v: 1,
    f: c.flowers.map((f) => [f.type, f.color.slice(1), f.secondaryColor.slice(1)]),
    b: [c.beam.primaryColor.slice(1), c.beam.secondaryColor.slice(1), c.beam.animation, c.beam.effect],
    d: c.dance,
  };
}

function fromCompact(c: CompactConfig): unknown {
  return {
    version: c.v,
    flowers: (c.f ?? []).map((f) => ({ type: f[0], color: "#" + f[1], secondaryColor: "#" + f[2] })),
    beam: {
      primaryColor: "#" + (c.b?.[0] ?? ""),
      secondaryColor: "#" + (c.b?.[1] ?? ""),
      animation: c.b?.[2],
      effect: c.b?.[3],
    },
    dance: c.d,
  };
}

function toBase64Url(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(s: string): string {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeConfig(c: CreationConfig): string {
  return toBase64Url(JSON.stringify(toCompact(c)));
}

/** Returns null when the payload is unreadable; sanitize afterwards. */
export function decodeConfig(encoded: string): CreationConfig | null {
  try {
    if (typeof encoded !== "string" || encoded.length > 2048) return null;
    const parsed: unknown = JSON.parse(fromBase64Url(encoded));
    if (!isRecord(parsed)) return null;
    return sanitizeConfig(fromCompact(parsed as unknown as CompactConfig));
  } catch {
    return null;
  }
}

export function buildShareUrl(c: CreationConfig): string {
  const base = typeof window !== "undefined" ? window.location.origin + window.location.pathname : "";
  return `${base}?c=${encodeConfig(c)}#create`;
}

/* ------------------------------------------------------------------ */
/* Randomize — curated, always harmonious                              */
/* ------------------------------------------------------------------ */

const HARMONIOUS_BEAMS: Array<[string, string]> = [
  ["#FF365D", "#A56BFF"],
  ["#FF5EAB", "#8D5CFF"],
  ["#F42F55", "#FF9E7A"],
  ["#A56BFF", "#FF5EAB"],
  ["#FF365D", "#5EC8FF"],
  ["#FF7AB8", "#FFC9E0"],
];

function rand<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function randomConfig(): CreationConfig {
  const typeA = rand(FLOWER_TYPES);
  let typeB = rand(FLOWER_TYPES);
  if (typeB === typeA) typeB = FLOWER_TYPES[(FLOWER_TYPES.indexOf(typeA) + 1) % FLOWER_TYPES.length];
  const twoFlowers = Math.random() > 0.25;
  const mk = (t: FlowerType): FlowerConfig => ({
    type: t,
    color: flowerPalette[t].primary,
    secondaryColor: flowerPalette[t].secondary,
  });
  const [bp, bs] = rand(HARMONIOUS_BEAMS);
  return {
    version: 1,
    flowers: twoFlowers ? [mk(typeA), mk(typeB)] : [mk(typeA)],
    beam: { primaryColor: bp, secondaryColor: bs, animation: rand(BEAM_ANIMATIONS), effect: rand(BEAM_EFFECTS) },
    dance: rand(DANCE_PRESETS),
  };
}

/* ------------------------------------------------------------------ */
/* Community record                                                    */
/* ------------------------------------------------------------------ */

export interface Creation {
  id: string;
  createdAt: string;
  title: string | null;
  creatorLabel: string;
  config: CreationConfig;
  origin: "studio" | "local" | "community";
}

export const TITLE_MAX = 48;
export const CREATOR_MAX = 24;

export function sanitizeText(v: unknown, max: number): string {
  if (typeof v !== "string") return "";
  // Strip control chars; render as plain text everywhere (never HTML).
  return v.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, max);
}