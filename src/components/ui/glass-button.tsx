"use client";

/**
 * GlassButton — premium pill CTA with a quiet inner glow, thin outline and
 * crisp text. Adapted from the glowing-CTA reference; glow follows the live
 * palette. Real button semantics, visible focus, disabled states.
 */

import * as React from "react";
import { hexToRgbString, parseHex } from "@/lib/config/design-tokens";

export interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  glowColor?: string;
  variant?: "primary" | "quiet";
  size?: "md" | "sm";
}

export const GlassButton = React.forwardRef<HTMLButtonElement, GlassButtonProps>(
  function GlassButton(
    { children, className = "", glowColor = "#FF365D", variant = "primary", size = "md", type = "button", style, ...props },
    ref,
  ) {
    const rgb = parseHex(glowColor) ? glowColor : "#FF365D";
    const pad = size === "sm" ? "px-5 py-2.5 text-sm" : "px-8 py-4 text-[15px]";
    return (
      <button
        ref={ref}
        type={type}
        className={`group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full font-medium text-[#F5EDF2] outline-none transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:-translate-y-px active:translate-y-0 active:scale-[0.985] focus-visible:ring-2 focus-visible:ring-[#FF5EAB] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060509] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0 ${pad} ${className}`}
        style={{
          background:
            variant === "primary"
              ? "linear-gradient(135deg, rgba(255,255,255,0.09), rgba(255,255,255,0.02))"
              : "rgba(255,255,255,0.025)",
          border: "1px solid rgba(255,255,255,0.16)",
          boxShadow: `0 0 26px ${hexToRgbString(rgb, variant === "primary" ? 0.17 : 0.07)}, inset 0 1px 0 rgba(255,255,255,0.12)`,
          ...style,
        }}
        {...props}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background: `radial-gradient(ellipse at 50% 118%, ${hexToRgbString(rgb, variant === "primary" ? 0.4 : 0.16)}, transparent 68%)`,
          }}
        />
        <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
      </button>
    );
  },
);