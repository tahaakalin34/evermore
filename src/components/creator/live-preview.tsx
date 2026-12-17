"use client";

/**
 * LivePreview — the same authored visual system as the story, driven by a
 * CreationConfig. One rAF loop; paused while offscreen. The couple is always
 * in the dancing state here, so every change is visible immediately.
 */

import * as React from "react";
import type { CreationConfig } from "@/lib/config/creation";
import { FlowerScene, type FlowerSceneHandle } from "@/components/story/flower-scene";
import { CoupleStage, type CoupleStageHandle } from "@/components/story/couple-stage";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

interface LivePreviewProps {
  config: CreationConfig;
  className?: string;
  flowerHeight?: number;
}

const FULL_STATE = { reveal: 1, gaze: 1, approach: 1, embrace: 1, danceBlend: 1 };

export function LivePreview({ config, className = "", flowerHeight = 210 }: LivePreviewProps) {
  const reducedMotion = useReducedMotion();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const flowerRef = React.useRef<FlowerSceneHandle>(null);
  const coupleRef = React.useRef<CoupleStageHandle>(null);
  const reducedRef = React.useRef(reducedMotion);
  reducedRef.current = reducedMotion;

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let raf = 0;
    let last = performance.now();
    let active = true;
    let drewStill = false;

    const io = new IntersectionObserver(([e]) => {
      active = e.isIntersecting;
      if (active) drewStill = false;
    }, { rootMargin: "60px" });
    io.observe(root);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(64, now - last);
      last = now;
      if (!active) return;
      const still = reducedRef.current;
      if (still && drewStill) return;
      drewStill = still;
      flowerRef.current?.draw(now, 1, still);
      coupleRef.current?.draw(now, dt, FULL_STATE);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  /* config changes must repaint even in reduced-motion mode */
  React.useEffect(() => {
    const now = performance.now();
    flowerRef.current?.draw(now, 1, reducedMotion);
    coupleRef.current?.draw(now, 16, FULL_STATE);
  }, [config, reducedMotion]);

  return (
    <div ref={rootRef} className={`overflow-hidden rounded-3xl border border-white/8 bg-[#0A0712] ${className}`}>
      <div style={{ height: flowerHeight }} className="relative">
        <FlowerScene ref={flowerRef} flowers={config.flowers} compact className="absolute inset-0"
          label="Live preview of the selected ASCII flowers." />
      </div>
      <div className="border-t border-white/6">
        <CoupleStage ref={coupleRef} beam={config.beam} dance={config.dance} reducedMotion={reducedMotion}
          label="Live preview of the couple, their cosmic connection and the selected dance." />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Static thumbnail for gallery cards — one render, zero loops         */
/* ------------------------------------------------------------------ */

import { createFlowerRenderer } from "@/lib/flowers/flower-fields";

export function FlowerThumb({ config, className = "" }: { config: CreationConfig; className?: string }) {
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const renderer = createFlowerRenderer(canvas);
    renderer.setFlowers(config.flowers);
    const render = () => {
      const w = wrap.clientWidth, h = wrap.clientHeight;
      if (w === 0 || h === 0) return;
      renderer.resize(w, h, Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.draw(1200, { fade: 1, compact: true, still: true });
    };
    render();
    const ro = new ResizeObserver(render);
    ro.observe(wrap);
    return () => {
      ro.disconnect();
      renderer.destroy();
    };
  }, [config]);

  return (
    <div ref={wrapRef} className={`relative ${className}`} aria-hidden="true">
      <canvas ref={canvasRef} style={{ position: "absolute", inset: 0 }} />
    </div>
  );
}