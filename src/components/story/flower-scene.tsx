"use client";

/**
 * FlowerScene — canvas host for the ASCII flower renderer.
 * Renders once per config change; frames are driven by the parent's single
 * requestAnimationFrame loop via the imperative handle.
 */

import * as React from "react";
import type { FlowerConfig } from "@/lib/config/creation";
import { createFlowerRenderer, type FlowerRenderer } from "@/lib/flowers/flower-fields";

export interface FlowerSceneHandle {
  draw(timeMs: number, fade: number, still: boolean): void;
}

interface FlowerSceneProps {
  flowers: FlowerConfig[];
  compact?: boolean;
  className?: string;
  label?: string;
}

export const FlowerScene = React.forwardRef<FlowerSceneHandle, FlowerSceneProps>(
  function FlowerScene({ flowers, compact = false, className, label }, ref) {
    const wrapRef = React.useRef<HTMLDivElement>(null);
    const canvasRef = React.useRef<HTMLCanvasElement>(null);
    const rendererRef = React.useRef<FlowerRenderer | null>(null);
    const compactRef = React.useRef(compact);
    compactRef.current = compact;

    React.useEffect(() => {
      const wrap = wrapRef.current;
      const canvas = canvasRef.current;
      if (!wrap || !canvas) return;
      const renderer = createFlowerRenderer(canvas);
      rendererRef.current = renderer;

      const doResize = () => {
        const w = wrap.clientWidth;
        const h = wrap.clientHeight;
        if (w === 0 || h === 0) return;
        const dpr = Math.min(window.devicePixelRatio || 1, w < 640 ? 1.75 : 2);
        renderer.resize(w, h, dpr);
      };
      doResize();
      const ro = new ResizeObserver(doResize);
      ro.observe(wrap);
      return () => {
        ro.disconnect();
        renderer.destroy();
        rendererRef.current = null;
      };
    }, []);

    React.useEffect(() => {
      rendererRef.current?.setFlowers(flowers);
    }, [flowers]);

    React.useImperativeHandle(ref, () => ({
      draw(timeMs, fade, still) {
        rendererRef.current?.draw(timeMs, { fade, still, compact: compactRef.current });
      },
    }), []);

    return (
      <div ref={wrapRef} className={className || "relative"} role="img"
        aria-label={label ?? "Two flowers drawn from ASCII glyphs — a crinkled crimson pomegranate blossom and a deep burgundy rose — rotating slowly on a near-black sky."}>
        <canvas ref={canvasRef} style={{ position: "absolute", inset: 0 }} aria-hidden="true" />
      </div>
    );
  },
);