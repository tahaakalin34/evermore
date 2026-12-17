"use client";

/**
 * LayeredText — small editorial typography accent (GSAP hover reveal),
 * adapted from the supplied reference with proper cleanup and responsive CSS.
 * Used sparingly: the studio heading only. The flowers stay the hero.
 */

import * as React from "react";
import { gsap } from "gsap";

export interface LayeredTextLine {
  top: string;
  bottom: string;
}

export interface LayeredTextProps {
  lines: LayeredTextLine[];
  className?: string;
  reducedMotion?: boolean;
}

export function LayeredText({ lines, className = "", reducedMotion = false }: LayeredTextProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const timelineRef = React.useRef<gsap.core.Timeline | null>(null);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container || reducedMotion) return;
    const layers = Array.from(container.querySelectorAll<HTMLElement>("[data-layer]"));
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });
      tl.to(layers, { yPercent: -100, duration: 0.6, ease: "power2.out", stagger: 0.05 });
      timelineRef.current = tl;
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
      ctx.revert();
    };
  }, [lines, reducedMotion]);

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      className={`layered-text select-none font-semibold uppercase outline-none focus-visible:ring-2 focus-visible:ring-[#FF5EAB] focus-visible:ring-offset-4 focus-visible:ring-offset-[#060509] rounded-md ${className}`}
      aria-label={lines.map((l) => l.bottom || l.top).filter(Boolean).join(" ")}
    >
      <ul className="m-0 flex list-none flex-col items-start p-0" aria-hidden="true">
        {lines.map((line, index) => (
          <li
            key={`${line.top}-${line.bottom}-${index}`}
            className="layered-line relative overflow-hidden"
            style={{
              transform:
                index % 2 === 0
                  ? "skew(58deg, -25deg) scaleY(.72)"
                  : "skew(0deg, -25deg) scaleY(1.28)",
            }}
          >
            <p data-layer className="layered-row m-0 whitespace-nowrap px-3">
              {line.top || "\u00A0"}
            </p>
            <p data-layer className="layered-row m-0 whitespace-nowrap px-3">
              {line.bottom || "\u00A0"}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}