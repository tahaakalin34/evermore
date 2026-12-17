"use client";

/**
 * GlassSurface — restrained dark glass for editor surfaces and toolbars.
 * Adapted from the supplied Liquid Glass reference: layered backdrop blur,
 * translucent fill, border highlight. No SVG displacement filter (costly and
 * inconsistent); never used as a large panel over the artwork.
 */

import * as React from "react";

export interface GlassSurfaceProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export function GlassSurface({ children, className = "", style }: GlassSurfaceProps) {
  return (
    <div
      className={`relative isolate overflow-hidden rounded-2xl ${className}`}
      style={{
        boxShadow: "0 8px 28px rgba(0,0,0,0.32), inset 0 1px 0 rgba(255,255,255,0.09)",
        ...style,
      }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit]"
        style={{
          background: "var(--glass-fill, rgba(255,255,255,0.045))",
          backdropFilter: "blur(14px) saturate(135%)",
          WebkitBackdropFilter: "blur(14px) saturate(135%)",
        }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit]"
        style={{
          border: "1px solid var(--glass-border, rgba(255,255,255,0.12))",
          boxShadow: "inset 0 1px 1px rgba(255,255,255,0.08), inset 0 -1px 1px rgba(0,0,0,0.2)",
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}