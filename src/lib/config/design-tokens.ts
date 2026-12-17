/**
 * EVERMORE design tokens.
 * Single source of truth for the palette. The story uses these defaults;
 * Create Yours overrides flower/beam colors per creation via CreationConfig.
 */

export const tokens = {
  bg: "#060509",
  bgDeep: "#030207",
  surface: "#0D0A13",
  ink: "#F5EDF2",
  muted: "#9A8FA3",
  faint: "#5C5366",

  crimson: "#FF365D",
  pomegranate: "#F42F55",
  burgundy: "#8B1E45",
  wine: "#5E1230",
  rose: "#FF5EAB",
  violet: "#A56BFF",
  pale: "#FFF0F4",
} as const;

/** Default flower identities (starting directions from the brief, refined). */
export const flowerPalette = {
  pomegranate: { primary: "#F42F55", secondary: "#FFB3C0" },
  rose: { primary: "#8B1E45", secondary: "#FF5EAB" },
  lotus: { primary: "#A56BFF", secondary: "#FFF0F4" },
  chrysanthemum: { primary: "#FF5EAB", secondary: "#FFD9A6" },
} as const;

export const beamPalette = {
  primary: "#FF365D",
  secondary: "#A56BFF",
} as const;

export type Hex = string;

/** Parse #RGB / #RRGGBB into [r,g,b]; returns null when invalid. */
export function parseHex(hex: string): [number, number, number] | null {
  if (typeof hex !== "string") return null;
  const h = hex.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(h)) {
    return [
      parseInt(h[0] + h[0], 16),
      parseInt(h[1] + h[1], 16),
      parseInt(h[2] + h[2], 16),
    ];
  }
  if (/^[0-9a-fA-F]{6}$/.test(h)) {
    return [
      parseInt(h.slice(0, 2), 16),
      parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16),
    ];
  }
  return null;
}

export function isValidHex(hex: string): boolean {
  return parseHex(hex) !== null;
}

/** Normalize to lowercase #rrggbb, or null. */
export function normalizeHex(hex: string): string | null {
  const rgb = parseHex(hex);
  if (!rgb) return null;
  return "#" + rgb.map((v) => v.toString(16).padStart(2, "0")).join("");
}

export function mixHex(a: string, b: string, t: number): string {
  const ca = parseHex(a) ?? [255, 255, 255];
  const cb = parseHex(b) ?? [255, 255, 255];
  const k = Math.min(1, Math.max(0, t));
  const m = ca.map((v, i) => Math.round(v + (cb[i] - v) * k));
  return "#" + m.map((v) => v.toString(16).padStart(2, "0")).join("");
}

export function hexToRgbString(hex: string, alpha = 1): string {
  const [r, g, b] = parseHex(hex) ?? [255, 255, 255];
  return `rgba(${r},${g},${b},${alpha})`;
}

/** Relative luminance — used to keep picker text readable. */
export function luminance(hex: string): number {
  const [r, g, b] = parseHex(hex) ?? [0, 0, 0];
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}