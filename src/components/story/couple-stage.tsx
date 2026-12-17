"use client";

/**
 * CoupleStage — the two characters and their cosmic connection.
 *
 * Characters are original vector silhouettes: a shorter, short-haired woman
 * and a broader-built man, facing each other with locked, luminous eyes.
 * The SVG structure renders once; every frame is applied imperatively
 * (transforms + one effects canvas), so re-renders never duplicate loops.
 *
 * The same component drives the story and the studio live preview.
 */

import * as React from "react";
import type { BeamConfig, DancePreset } from "@/lib/config/creation";
import { createBeamRenderer, STAGE_W, STAGE_H, type BeamRenderer } from "@/lib/animation/beam-renderer";
import { lerp, rotPoint, type StageState } from "@/lib/animation/stage-state";
import { mixHex } from "@/lib/config/design-tokens";

export interface CoupleStageHandle {
  draw(timeMs: number, dtMs: number, state: StageState): void;
}

interface CoupleStageProps {
  beam: BeamConfig;
  dance: DancePreset;
  reducedMotion: boolean;
  className?: string;
  label?: string;
}

const GROUND = 560;
const MALE_START = 330, MALE_END = 460;
const FEMALE_START = 672, FEMALE_END = 542;

/* dance presets — every term is periodic in T, so the loop is seamless */
const DANCE_MOTION: Record<DancePreset, (th: number) => { sway: number; dx: number; dy: number; lean: number; arm: number }> = {
  "slow-sway": (th) => ({
    sway: 2.3 * Math.sin(th),
    dx: 9 * Math.sin(th),
    dy: 2.4 * Math.sin(2 * th + 0.7) - 2.4,
    lean: 0.8 * Math.sin(th + Math.PI / 2),
    arm: 1.2 * Math.sin(th + 1),
  }),
  "gentle-waltz": (th) => ({
    sway: 3 * Math.sin(th),
    dx: 15 * Math.sin(th),
    dy: -3 + 3 * Math.sin(3 * th + 0.4),
    lean: 1 * Math.sin(th + Math.PI / 2),
    arm: 1.6 * Math.sin(th + 0.8),
  }),
  "close-embrace": (th) => ({
    sway: 0.9 * Math.sin(th),
    dx: 3 * Math.sin(th),
    dy: 1.6 * Math.sin(2 * th),
    lean: 0.4 * Math.sin(th + Math.PI / 2),
    arm: 0.5 * Math.sin(th + 1.4),
  }),
};

const DANCE_PERIOD: Record<DancePreset, number> = {
  "slow-sway": 6.4,
  "gentle-waltz": 5.2,
  "close-embrace": 7.5,
};

export const CoupleStage = React.forwardRef<CoupleStageHandle, CoupleStageProps>(
  function CoupleStage({ beam, dance, reducedMotion, className, label }, ref) {
    const wrapRef = React.useRef<HTMLDivElement>(null);
    const canvasRef = React.useRef<HTMLCanvasElement>(null);
    const rendererRef = React.useRef<BeamRenderer | null>(null);

    const danceRef = React.useRef<SVGGElement>(null);
    const coupleRef = React.useRef<SVGGElement>(null);
    const maleRootRef = React.useRef<SVGGElement>(null);
    const femaleRootRef = React.useRef<SVGGElement>(null);
    const maleLeanRef = React.useRef<SVGGElement>(null);
    const femaleLeanRef = React.useRef<SVGGElement>(null);
    const maleHeadRef = React.useRef<SVGGElement>(null);
    const femaleHeadRef = React.useRef<SVGGElement>(null);
    const maleNearArmRef = React.useRef<SVGGElement>(null);
    const maleFarArmRef = React.useRef<SVGGElement>(null);
    const femaleNearArmRef = React.useRef<SVGGElement>(null);
    const femaleFarArmRef = React.useRef<SVGGElement>(null);
    const groundGlowRef = React.useRef<SVGEllipseElement>(null);

    const maleRimStopRef = React.useRef<SVGStopElement>(null);
    const femaleRimStopRef = React.useRef<SVGStopElement>(null);
    const maleEyeGlowRef = React.useRef<SVGStopElement>(null);
    const femaleEyeGlowRef = React.useRef<SVGStopElement>(null);

    const propsRef = React.useRef({ beam, dance, reducedMotion });
    propsRef.current = { beam, dance, reducedMotion };

    /* renderer lifecycle — created once, cleaned up on unmount */
    React.useEffect(() => {
      const canvas = canvasRef.current;
      const wrap = wrapRef.current;
      if (!canvas || !wrap) return;
      const renderer = createBeamRenderer(canvas);
      rendererRef.current = renderer;

      const doResize = () => {
        const w = wrap.clientWidth;
        const h = wrap.clientHeight;
        if (w === 0 || h === 0) return;
        const dpr = Math.min(window.devicePixelRatio || 1, w < 640 ? 1.75 : 2);
        renderer.resize(w, h, dpr);
        renderer.setQuality(w < 640);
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

    /* palette → SVG gradients + beam engine */
    React.useEffect(() => {
      rendererRef.current?.setConfig(beam);
      const femaleRim = mixHex(beam.secondaryColor, "#FF5EAB", 0.3);
      maleRimStopRef.current?.setAttribute("stop-color", beam.primaryColor);
      femaleRimStopRef.current?.setAttribute("stop-color", femaleRim);
      maleEyeGlowRef.current?.setAttribute("stop-color", beam.primaryColor);
      femaleEyeGlowRef.current?.setAttribute("stop-color", femaleRim);
    }, [beam]);

    React.useImperativeHandle(ref, () => ({
      draw(timeMs, dtMs, state) {
        const renderer = rendererRef.current;
        const { dance: preset, reducedMotion: still } = propsRef.current;
        const t = still ? 0 : timeMs;

        const maleX = lerp(MALE_START, MALE_END, state.approach);
        const femaleX = lerp(FEMALE_START, FEMALE_END, state.approach);

        /* autonomous dance — phase derives from the clock, blend scales it,
           so entering / leaving the loop never snaps */
        const th = ((t / 1000) / DANCE_PERIOD[preset]) * Math.PI * 2;
        const m = DANCE_MOTION[preset](th);
        const blend = still ? 0 : state.danceBlend;
        const sway = m.sway * blend;
        const dx = m.dx * blend;
        const dy = m.dy * blend;

        const breath = still ? 0 : Math.sin(t * 0.0016) * 1.1;
        const leanM = 3.5 * state.embrace + m.lean * blend;
        const leanF = -3.5 * state.embrace - m.lean * blend;
        const tiltM = 2 * state.approach + 7 * state.embrace + 0.6 * Math.sin(th + 0.5) * blend;
        const tiltF = -2 * state.approach - 7 * state.embrace - 0.6 * Math.sin(th + 0.5) * blend;
        const armM = -(8 * state.approach + 64 * state.embrace) + m.arm * blend;
        const armF = 6 * state.approach + 62 * state.embrace - m.arm * blend;

        // gentle cinematic push-in as they embrace
        const push = 1 + 0.07 * state.embrace;
        danceRef.current?.setAttribute(
          "transform",
          `translate(${dx.toFixed(2)} ${dy.toFixed(2)}) rotate(${sway.toFixed(2)} 500 556) translate(500 540) scale(${push.toFixed(4)}) translate(-500 -540)`,
        );
        coupleRef.current?.setAttribute("opacity", state.reveal.toFixed(3));
        coupleRef.current?.setAttribute("transform", `translate(0 ${((1 - state.reveal) * 22).toFixed(2)})`);
        maleRootRef.current?.setAttribute("transform", `translate(${maleX.toFixed(2)} ${GROUND})`);
        femaleRootRef.current?.setAttribute("transform", `translate(${femaleX.toFixed(2)} ${GROUND})`);
        maleLeanRef.current?.setAttribute("transform", `translate(0 ${breath.toFixed(2)}) rotate(${leanM.toFixed(2)} 0 -146)`);
        femaleLeanRef.current?.setAttribute("transform", `translate(0 ${(breath * 0.9).toFixed(2)}) rotate(${leanF.toFixed(2)} 0 -140)`);
        maleHeadRef.current?.setAttribute("transform", `rotate(${tiltM.toFixed(2)} 2 -278)`);
        femaleHeadRef.current?.setAttribute("transform", `rotate(${tiltF.toFixed(2)} -2 -230)`);
        maleNearArmRef.current?.setAttribute("transform", `rotate(${armM.toFixed(2)} 36 -244)`);
        maleFarArmRef.current?.setAttribute("transform", `rotate(${(-20 * state.embrace).toFixed(2)} -36 -246)`);
        femaleNearArmRef.current?.setAttribute("transform", `rotate(${armF.toFixed(2)} -24 -204)`);
        femaleFarArmRef.current?.setAttribute("transform", `rotate(${(18 * state.embrace).toFixed(2)} 22 -206)`);
        groundGlowRef.current?.setAttribute("opacity", (state.reveal * 0.5).toFixed(3));

        /* anchors — same math as the SVG transforms, so effects stay glued */
        const anchor = (lx: number, ly: number, rootX: number, lean: number, leanY: number, headTilt?: number, headCY?: number) => {
          let p = { x: lx, y: ly };
          if (headTilt !== undefined && headCY !== undefined) p = rotPoint(p.x, p.y, lx > 0 ? 2 : -2, headCY, headTilt);
          p = rotPoint(p.x, p.y, 0, leanY, lean);
          p = { x: p.x + rootX, y: p.y + GROUND + (rootX === maleX ? breath : breath * 0.9) };
          p = { x: 500 + (p.x - 500) * push, y: 540 + (p.y - 540) * push };
          p = rotPoint(p.x, p.y, 500, 556, sway);
          return { x: p.x + dx, y: p.y + dy };
        };

        renderer?.draw(timeMs, dtMs, {
          maleEye: anchor(18, -308, maleX, leanM, -146, tiltM, -278),
          femaleEye: anchor(-16, -252, femaleX, leanF, -140, tiltF, -230),
          maleChest: anchor(12, -226, maleX, leanM, -146),
          femaleChest: anchor(-10, -186, femaleX, leanF, -140),
          gaze: state.gaze,
          embrace: state.embrace,
          danceBlend: state.danceBlend,
        }, still);
      },
    }), []);

    const maleRim = "url(#evermore-male-rim)";
    const femaleRim = "url(#evermore-female-rim)";

    return (
      <div
        ref={wrapRef}
        className={className}
        style={{ position: "relative", aspectRatio: `${STAGE_W} / ${STAGE_H}` }}
        role="img"
        aria-label={label ?? "Two figures — a shorter woman with short hair and a broader man — whose eyes meet while a stream of light flows from his heart to hers."}
      >
        <svg
          viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="evermore-body" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#191024" />
              <stop offset="1" stopColor="#07040C" />
            </linearGradient>
            <linearGradient id="evermore-hair" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#241733" />
              <stop offset="1" stopColor="#0D0716" />
            </linearGradient>
            <linearGradient id="evermore-male-rim" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0.25" stopColor="#FF365D" stopOpacity="0" />
              <stop offset="1" ref={maleRimStopRef} stopColor="#FF365D" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="evermore-female-rim" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0.25" stopColor="#FF5EAB" stopOpacity="0" />
              <stop offset="1" ref={femaleRimStopRef} stopColor="#FF5EAB" stopOpacity="0.95" />
            </linearGradient>
            <radialGradient id="evermore-male-eye">
              <stop offset="0" ref={maleEyeGlowRef} stopColor="#FF365D" stopOpacity="0.7" />
              <stop offset="1" stopColor="#FF365D" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="evermore-female-eye">
              <stop offset="0" ref={femaleEyeGlowRef} stopColor="#FF5EAB" stopOpacity="0.7" />
              <stop offset="1" stopColor="#FF5EAB" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="evermore-ground">
              <stop offset="0" stopColor="#A56BFF" stopOpacity="0.16" />
              <stop offset="1" stopColor="#A56BFF" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* faint stars */}
          <g fill="#F5EDF2" opacity="0.16">
            <circle cx="120" cy="90" r="1" /><circle cx="860" cy="60" r="1.2" />
            <circle cx="740" cy="150" r="0.8" /><circle cx="220" cy="190" r="0.9" />
            <circle cx="930" cy="240" r="0.8" /><circle cx="80" cy="330" r="1" />
            <circle cx="500" cy="60" r="0.9" /><circle cx="370" cy="120" r="0.7" />
          </g>

          <ellipse ref={groundGlowRef} cx="500" cy="566" rx="240" ry="26" fill="url(#evermore-ground)" opacity="0" />

          <g ref={coupleRef} opacity="0">
            <g ref={danceRef}>
              {/* ============ MALE ============ */}
              <g ref={maleRootRef}>
                {/* legs */}
                <path d="M -34 -148 C -32 -100 -30 -60 -28 -8 L -6 -8 C -8 -60 -10 -110 -12 -148 Z" fill="url(#evermore-body)" />
                <path d="M 8 -148 C 12 -100 14 -60 12 -8 L 34 -8 C 36 -60 34 -110 30 -148 Z" fill="url(#evermore-body)" stroke={maleRim} strokeWidth="1" />
                <path d="M -30 -8 L -4 -8 L -4 0 L -34 0 C -38 -2 -36 -6 -30 -8 Z" fill="#0A0612" />
                <path d="M 10 -8 L 36 -8 C 42 -6 43 -2 38 0 L 10 0 Z" fill="#0A0612" stroke={maleRim} strokeWidth="0.8" />
                <g ref={maleLeanRef}>
                  {/* far arm */}
                  <g ref={maleFarArmRef}>
                    <path d="M -36 -246 C -48 -238 -52 -218 -50 -196 C -48 -174 -44 -156 -40 -140 C -38 -132 -30 -132 -28 -140 C -30 -160 -32 -182 -30 -204 C -29 -222 -30 -238 -36 -246 Z" fill="#0B0714" />
                  </g>
                  {/* torso — broad shoulders */}
                  <path
                    d="M -52 -252 C -30 -263 30 -263 50 -250 C 59 -240 57 -210 50 -184 C 47 -168 45 -156 44 -144 L -40 -144 C -47 -170 -53 -212 -52 -252 Z"
                    fill="url(#evermore-body)" stroke={maleRim} strokeWidth="1.5"
                  />
                  {/* neck */}
                  <path d="M -4 -282 L 14 -280 L 16 -256 L -6 -258 Z" fill="url(#evermore-body)" />
                  <g ref={maleHeadRef}>
                    <path
                      d="M -20 -318 C -18 -337 -2 -344 10 -340 C 24 -335 30 -323 29 -311 C 29 -306 31 -303 32 -300 C 33 -298 31 -296 29 -295 C 30 -290 28 -284 22 -281 C 16 -277 6 -276 0 -278 C -14 -282 -22 -299 -20 -318 Z"
                      fill="url(#evermore-body)" stroke={maleRim} strokeWidth="1.3"
                    />
                    {/* short textured crop */}
                    <path
                      d="M -23 -314 C -23 -338 -6 -348 10 -344 C 22 -341 29 -332 29 -323 C 21 -332 9 -336 -2 -333 C -13 -330 -19 -324 -23 -314 Z"
                      fill="url(#evermore-hair)" stroke={maleRim} strokeWidth="0.7"
                    />
                    <path d="M -22 -316 C -21 -308 -20 -302 -18 -298 L -14 -300 C -16 -306 -17 -312 -17 -318 Z" fill="url(#evermore-hair)" />
                    {/* locked eye */}
                    <circle cx="18" cy="-308" r="8" fill="url(#evermore-male-eye)" />
                    <path d="M 13 -308 C 15 -311 21 -311 23 -308 C 21 -305.4 15 -305.4 13 -308 Z" fill="#FFF0F4" />
                    <path d="M 12 -314 C 16 -316.5 22 -316.5 25 -314.5" stroke="#3A2A44" strokeWidth="1.4" fill="none" strokeLinecap="round" />
                    {/* faint smile */}
                    <path d="M 22 -288 C 24 -287 26 -287.4 27 -288.6" stroke="#4A3355" strokeWidth="1" fill="none" strokeLinecap="round" />
                  </g>
                  {/* near arm — wraps around her */}
                  <g ref={maleNearArmRef}>
                    <path
                      d="M 36 -244 C 48 -238 52 -220 50 -200 C 48 -180 44 -160 40 -142 C 38 -133 29 -133 28 -142 C 30 -164 32 -186 30 -206 C 29 -222 30 -236 36 -244 Z"
                      fill="url(#evermore-body)" stroke={maleRim} strokeWidth="1.2"
                    />
                    <circle cx="34" cy="-137" r="6.5" fill="url(#evermore-body)" stroke={maleRim} strokeWidth="0.8" />
                  </g>
                </g>
              </g>

              {/* ============ FEMALE ============ */}
              <g ref={femaleRootRef}>
                {/* legs */}
                <path d="M 6 -92 C 8 -60 10 -30 12 -6 L 24 -6 C 22 -34 20 -64 18 -92 Z" fill="url(#evermore-body)" />
                <path d="M -22 -92 C -20 -60 -18 -30 -16 -6 L -4 -6 C -6 -34 -8 -64 -8 -92 Z" fill="url(#evermore-body)" stroke={femaleRim} strokeWidth="1" />
                <path d="M 10 -6 L 26 -6 L 28 0 L 8 0 C 5 -2 6 -5 10 -6 Z" fill="#0A0612" />
                <path d="M -18 -6 L -2 -6 L -2 0 L -24 0 C -28 -2 -26 -5 -18 -6 Z" fill="#0A0612" stroke={femaleRim} strokeWidth="0.8" />
                <g ref={femaleLeanRef}>
                  {/* far arm */}
                  <g ref={femaleFarArmRef}>
                    <path d="M 22 -206 C 30 -199 33 -184 32 -168 C 31 -152 28 -138 25 -126 C 23 -119 16 -119 15 -126 C 17 -142 18 -160 17 -176 C 16 -190 18 -200 22 -206 Z" fill="#170F22" />
                  </g>
                  {/* dress — compact bodice, soft A-line hem */}
                  <path
                    d="M -32 -212 C -12 -221 12 -221 30 -210 C 35 -198 32 -178 26 -160 C 34 -136 40 -114 42 -96 C 16 -84 -22 -90 -46 -96 C -42 -118 -36 -138 -28 -160 C -34 -178 -36 -198 -32 -212 Z"
                    fill="url(#evermore-body)" stroke={femaleRim} strokeWidth="1.5"
                  />
                  {/* neck */}
                  <path d="M -10 -234 L 6 -233 L 8 -214 L -12 -215 Z" fill="url(#evermore-body)" />
                  <g ref={femaleHeadRef}>
                    <path
                      d="M 17 -262 C 16 -279 4 -286 -6 -283 C -18 -279 -23 -269 -22 -259 C -22 -255 -24 -252.6 -25 -250 C -26 -248 -24 -246.4 -22 -245.6 C -23 -241 -21 -236 -16 -233.4 C -11 -230.6 -3 -230 2 -231.6 C 13 -235 18 -247 17 -262 Z"
                      fill="url(#evermore-body)" stroke={femaleRim} strokeWidth="1.3"
                    />
                    {/* short pixie-bob — clearly short hair */}
                    <path
                      d="M -25 -256 C -28 -277 -14 -290 0 -288 C 14 -286 22 -276 21 -262 C 20.5 -254 19 -248 16 -243 C 15 -252 12 -259 6 -263 C -4 -269 -15 -266 -21 -258 C -23 -255.6 -24 -255 -25 -256 Z"
                      fill="url(#evermore-hair)" stroke={femaleRim} strokeWidth="0.7"
                    />
                    <path d="M 16 -246 C 18 -242 20 -240 23 -239 C 21 -236 17 -236 14 -238 Z" fill="url(#evermore-hair)" />
                    {/* locked eye, lashes */}
                    <circle cx="-16" cy="-252" r="7.5" fill="url(#evermore-female-eye)" />
                    <path d="M -21 -252 C -19 -254.8 -13 -254.8 -11 -252 C -13 -249.6 -19 -249.6 -21 -252 Z" fill="#FFF0F4" />
                    <path d="M -22 -255.5 C -24 -256.5 -25 -257.5 -25.5 -258.5" stroke="#3A2A44" strokeWidth="1" fill="none" strokeLinecap="round" />
                    <path d="M -21 -258 C -17 -260.4 -12 -260.4 -9 -258.6" stroke="#3A2A44" strokeWidth="1.3" fill="none" strokeLinecap="round" />
                    {/* faint smile */}
                    <path d="M -19 -240 C -17 -238.8 -15 -239 -13.6 -240" stroke="#4A3355" strokeWidth="1" fill="none" strokeLinecap="round" />
                  </g>
                  {/* near arm — reaches to his chest */}
                  <g ref={femaleNearArmRef}>
                    <path
                      d="M -24 -206 C -34 -199 -38 -184 -37 -166 C -36 -150 -32 -136 -29 -124 C -27 -116 -16 -116 -15 -124 C -17 -140 -18 -158 -17 -176 C -16 -190 -19 -200 -24 -206 Z"
                      fill="url(#evermore-limb)" stroke={femaleRim} strokeWidth="1.2"
                    />
                    <circle cx="-22" cy="-120" r="4" fill="url(#evermore-limb)" stroke={femaleRim} strokeWidth="0.7" />
                  </g>
                </g>
              </g>
            </g>
          </g>
        </svg>
        <canvas
          ref={canvasRef}
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          aria-hidden="true"
        />
      </div>
    );
  },
);
