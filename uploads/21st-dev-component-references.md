# 21st.dev UI Component References for EVERMORE

These references are adapted from the snippets supplied by the project owner. They are **not** mandatory to copy verbatim. Qwen should integrate only what improves EVERMORE, correct lifecycle / TypeScript / accessibility issues, and preserve the site's near-black high-contrast visual identity.

The original message included a full Liquid Glass demo (including a social icon dock and external demo links) and a GSAP `LayeredText` effect. The social dock, icon URLs, X profile link, and unrelated moving background image are intentionally excluded because they do not belong in EVERMORE.

---

## 1. Liquid Glass — relevant implementation shape

The useful parts of the supplied component are:

- A reusable glass wrapper / surface with layered backdrop blur, translucent fill, border highlight, and subtle shadow.
- A pill-like GlassButton with carefully eased hover / active states.
- An optional SVG displacement / distortion filter, which should be used only if tested and genuinely beneficial.

The component below is a clean, accessible starting point rather than a requirement to use it unchanged. Adapt colors, radius, padding, and glow to the live theme tokens.

```tsx
"use client";

import * as React from "react";

export interface GlassSurfaceProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  /** Use only when the surface is truly navigation. */
  href?: string;
  target?: React.HTMLAttributeAnchorTarget;
  "aria-label"?: string;
}

const baseSurfaceStyle: React.CSSProperties = {
  position: "relative",
  isolation: "isolate",
  overflow: "hidden",
  boxShadow: "0 8px 28px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255,255,255,0.12)",
  transition: "transform 500ms cubic-bezier(0.2, 0.8, 0.2, 1), border-color 500ms ease, box-shadow 500ms ease",
};

function SurfaceContent({
  children,
  className = "",
  style,
}: Pick<GlassSurfaceProps, "children" | "className" | "style">) {
  return (
    <div
      className={`evermore-glass-surface ${className}`}
      style={{ ...baseSurfaceStyle, ...style }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit]"
        style={{
          background: "var(--glass-fill, rgba(255,255,255,0.055))",
          backdropFilter: "blur(14px) saturate(135%)",
          WebkitBackdropFilter: "blur(14px) saturate(135%)",
        }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit]"
        style={{
          border: "1px solid var(--glass-border, rgba(255,255,255,0.14))",
          boxShadow: "inset 0 1px 1px rgba(255,255,255,0.12), inset 0 -1px 1px rgba(0,0,0,0.18)",
        }}
      />
      <span className="relative z-10">{children}</span>
    </div>
  );
}

export function GlassSurface({
  children,
  className,
  style,
  href,
  target,
  "aria-label": ariaLabel,
}: GlassSurfaceProps) {
  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={target === "_blank" ? "noopener noreferrer" : undefined}
        aria-label={ariaLabel}
        className="block rounded-[inherit] no-underline"
      >
        <SurfaceContent className={className} style={style}>
          {children}
        </SurfaceContent>
      </a>
    );
  }

  return (
    <SurfaceContent className={className} style={style}>
      {children}
    </SurfaceContent>
  );
}

export interface GlassButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  glowColor?: string;
  variant?: "primary" | "quiet";
}

export function GlassButton({
  children,
  className = "",
  glowColor = "var(--accent-primary, #ff3d65)",
  variant = "primary",
  type = "button",
  ...props
}: GlassButtonProps) {
  return (
    <button
      type={type}
      className={`evermore-glass-button group relative inline-flex items-center justify-center overflow-hidden rounded-full px-8 py-4 font-medium text-white outline-none transition-all duration-500 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      style={{
        background:
          variant === "primary"
            ? "linear-gradient(135deg, rgba(255,255,255,0.095), rgba(255,255,255,0.025))"
            : "rgba(255,255,255,0.025)",
        border: "1px solid rgba(255,255,255,0.16)",
        boxShadow: `0 0 28px color-mix(in srgb, ${glowColor} 16%, transparent), inset 0 1px 0 rgba(255,255,255,0.12)`,
      }}
      {...props}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: `radial-gradient(ellipse at 50% 115%, color-mix(in srgb, ${glowColor} 38%, transparent), transparent 68%)`,
        }}
      />
      <span className="relative z-10">{children}</span>
    </button>
  );
}
```

### Liquid-glass usage rules

- Use on a CTA, a compact toolbar, or an editor control group — not as a giant panel covering the artwork.
- Keep text contrast high. The original example used black text on a bright glass layer; EVERMORE should generally use light text on dark translucent glass.
- Do not assume `color-mix()` is supported in every target browser without checking; provide a fallback if needed.
- Avoid setting `filter: url(#glass-distortion)` on large surfaces by default. SVG turbulence / displacement can be costly and inconsistent. Prefer backdrop blur and subtle layered highlights unless tests prove the filter worthwhile.
- Buttons must have real actions, keyboard focus, disabled states, and accessible names.

---

## 2. LayeredText — GSAP typography reference

The supplied LayeredText uses a stack of paired words, skewed / offset layers, and a GSAP hover timeline. Its intended role in EVERMORE is a **small editorial accent**, such as a section transition or the Create Yours heading. It is optional.

```tsx
"use client";

import * as React from "react";
import { gsap } from "gsap";

export interface LayeredTextLine {
  top: string;
  bottom: string;
}

export interface LayeredTextProps {
  lines?: LayeredTextLine[];
  className?: string;
  fontSize?: string;
  mobileFontSize?: string;
  lineHeight?: number;
  mobileLineHeight?: number;
}

const defaultLines: LayeredTextLine[] = [
  { top: "", bottom: "A LITTLE" },
  { top: "A LITTLE", bottom: "UNIVERSE" },
  { top: "UNIVERSE", bottom: "FOR TWO" },
  { top: "FOR TWO", bottom: "" },
];

export function LayeredText({
  lines = defaultLines,
  className = "",
  fontSize = "clamp(2.5rem, 7vw, 5.5rem)",
  mobileFontSize = "clamp(2rem, 10vw, 3rem)",
  lineHeight = 66,
  mobileLineHeight = 42,
}: LayeredTextProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const timelineRef = React.useRef<gsap.core.Timeline | null>(null);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const paragraphs = Array.from(container.querySelectorAll<HTMLElement>("[data-layer]"));
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ paused: true });
      timeline.to(paragraphs, {
        yPercent: -100,
        duration: 0.65,
        ease: "power2.out",
        stagger: 0.055,
      });
      timelineRef.current = timeline;
    }, container);

    const play = () => timelineRef.current?.play();
    const reverse = () => timelineRef.current?.reverse();
    container.addEventListener("pointerenter", play);
    container.addEventListener("pointerleave", reverse);
    container.addEventListener("focusin", play);
    container.addEventListener("focusout", reverse);

    return () => {
      container.removeEventListener("pointerenter", play);
      container.removeEventListener("pointerleave", reverse);
      container.removeEventListener("focusin", play);
      container.removeEventListener("focusout", reverse);
      timelineRef.current?.kill();
      timelineRef.current = null;
      context.revert();
    };
  }, [lines]);

  return (
    <div
      ref={containerRef}
      className={`layered-text select-none font-sans font-semibold uppercase tracking-[-0.045em] ${className}`}
      style={{
        fontSize,
        // The mobile override should be supplied through CSS media queries in the host app.
        // Keep it as a CSS custom property so the component remains responsive.
        ["--layered-mobile-font-size" as string]: mobileFontSize,
        ["--layered-line-height" as string]: `${lineHeight}px`,
        ["--layered-mobile-line-height" as string]: `${mobileLineHeight}px`,
      } as React.CSSProperties}
    >
      <ul className="m-0 flex list-none flex-col items-center p-0">
        {lines.map((line, index) => (
          <li
            key={`${line.top}-${line.bottom}-${index}`}
            className="relative overflow-hidden"
            style={{
              height: "var(--layered-line-height)",
              transform:
                index % 2 === 0
                  ? "skew(58deg, -25deg) scaleY(.72)"
                  : "skew(0deg, -25deg) scaleY(1.28)",
            }}
          >
            <p
              data-layer
              className="m-0 whitespace-nowrap px-3 leading-none"
              style={{ height: "var(--layered-line-height)", lineHeight: "var(--layered-line-height)" }}
            >
              {line.top || "\u00A0"}
            </p>
            <p
              data-layer
              className="m-0 whitespace-nowrap px-3 leading-none"
              style={{ height: "var(--layered-line-height)", lineHeight: "var(--layered-line-height)" }}
            >
              {line.bottom || "\u00A0"}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

The implementation is intentionally a starting point. Qwen should test it with the installed GSAP / React versions, add responsive CSS (including the `--layered-mobile-*` variables), and disable or simplify the skew on small screens if legibility suffers. Do not use this as the primary hero animation; the flowers and couple must remain the visual focus.

---

## 3. Installation / integration notes

- The project should be TypeScript + Tailwind and compatible with shadcn conventions.
- Preferred component location: `src/components/ui/`, unless the existing repository uses another established alias / directory.
- GSAP is required only if LayeredText or scroll choreography uses it. Register `ScrollTrigger` once in the appropriate client-side module.
- Do not install packages already present in the repository.
- Do not add the original demo dock icons, icon URLs, external profile link, or remote background image.
- Preserve the project's current design system. The components should use CSS variables / design tokens rather than hard-coded blue or orange demo colors.
