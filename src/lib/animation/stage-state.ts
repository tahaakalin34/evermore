/** Narrative state shared by the scroll driver, flower scene and couple stage. */
export interface StageState {
  reveal: number;     // couple visibility 0..1
  gaze: number;       // eye contact / connection intensity 0..1
  approach: number;   // walking toward each other 0..1
  embrace: number;    // arms wrapping 0..1
  danceBlend: number; // autonomous dance blend 0..1
}

export const initialStageState = (): StageState => ({
  reveal: 0,
  gaze: 0,
  approach: 0,
  embrace: 0,
  danceBlend: 0,
});

export function smoothWindow(p: number, a: number, b: number): number {
  if (b <= a) return p >= b ? 1 : 0;
  const t = Math.min(1, Math.max(0, (p - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Rotate point (px,py) around (cx,cy) by deg degrees (SVG convention). */
export function rotPoint(px: number, py: number, cx: number, cy: number, deg: number) {
  const r = (deg * Math.PI) / 180;
  const c = Math.cos(r), s = Math.sin(r);
  const dx = px - cx, dy = py - cy;
  return { x: cx + dx * c - dy * s, y: cy + dx * s + dy * c };
}