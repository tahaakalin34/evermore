"use client";

/**
 * StoryExperience — the pinned scroll narrative.
 *
 * One ScrollTrigger writes a target progress; one rAF loop smooths it and
 * derives every narrative value (flower recede, reveal, gaze, approach,
 * embrace, dance blend) which is pushed imperatively into the flower and
 * couple renderers. No React state per frame, no duplicate loops, full
 * cleanup on unmount. The dance is autonomous once its threshold is reached.
 */

import * as React from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FlowerScene, type FlowerSceneHandle } from "@/components/story/flower-scene";
import { CoupleStage, type CoupleStageHandle } from "@/components/story/couple-stage";
import { GlassButton } from "@/components/ui/glass-button";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { DEFAULT_CONFIG } from "@/lib/config/creation";
import { storyCopy, storyWindows } from "@/lib/config/story-defaults";
import { initialStageState, smoothWindow } from "@/lib/animation/stage-state";

gsap.registerPlugin(ScrollTrigger);

interface Caption {
  text: string;
  in: [number, number];
  out: [number, number] | null;
}

const CAPTIONS: Caption[] = [
  { text: storyCopy.opening, in: [0, 0], out: [0.13, 0.22] },
  { text: storyCopy.gaze, in: [0.35, 0.43], out: [0.56, 0.63] },
  { text: storyCopy.embrace, in: [0.71, 0.77], out: [0.8, 0.86] },
  { text: storyCopy.dance, in: [0.87, 0.93], out: null },
];

export function StoryExperience() {
  const reducedMotion = useReducedMotion();
  const sectionRef = React.useRef<HTMLElement>(null);
  const flowerRef = React.useRef<FlowerSceneHandle>(null);
  const coupleRef = React.useRef<CoupleStageHandle>(null);
  const captionRefs = React.useRef<Array<HTMLParagraphElement | null>>([]);
  const hintRef = React.useRef<HTMLDivElement>(null);
  const ctaRef = React.useRef<HTMLDivElement>(null);
  const hairlineRef = React.useRef<HTMLDivElement>(null);
  const reducedRef = React.useRef(reducedMotion);
  reducedRef.current = reducedMotion;

  React.useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const state = initialStageState();
    let target = 0;
    let current = -1;
    let raf = 0;
    let last = performance.now();
    let active = true;

    const st = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        target = self.progress;
      },
    });
    target = st.progress;

    const io = new IntersectionObserver(
      ([entry]) => {
        active = entry.isIntersecting;
      },
      { rootMargin: "80px" },
    );
    io.observe(section);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(64, now - last);
      last = now;
      if (!active) return;

      const still = reducedRef.current;
      const k = still ? 1 : Math.min(1, dt * 0.0045);
      const prev = current;
      current = current < 0 ? target : current + (target - current) * k;
      if (Math.abs(current - target) < 0.0004) current = target;
      const p = current;

      const w = storyWindows;
      state.reveal = smoothWindow(p, w.reveal[0], w.reveal[1]);
      state.gaze = smoothWindow(p, w.gaze[0], w.gaze[1]);
      state.approach = smoothWindow(p, w.approach[0], w.approach[1]);
      state.embrace = smoothWindow(p, w.embrace[0], w.embrace[1]);
      state.danceBlend = smoothWindow(p, w.dance[0], w.dance[1]);
      const flowerFade = 1 - smoothWindow(p, w.flowersFade[0], w.flowersFade[1]);

      // skip identical static frames in reduced-motion mode
      if (still && prev === p && prev >= 0) return;

      flowerRef.current?.draw(now, flowerFade, still);
      coupleRef.current?.draw(now, dt, state);

      CAPTIONS.forEach((c, i) => {
        const el = captionRefs.current[i];
        if (!el) return;
        const fadeIn = smoothWindow(p, c.in[0], c.in[1]);
        const fadeOut = c.out ? 1 - smoothWindow(p, c.out[0], c.out[1]) : 1;
        const o = fadeIn * fadeOut;
        el.style.opacity = o.toFixed(3);
        el.style.transform = `translateY(${((1 - o) * 10).toFixed(1)}px)`;
      });
      if (hintRef.current) {
        hintRef.current.style.opacity = (1 - smoothWindow(p, 0.01, 0.06)).toFixed(3);
      }
      if (ctaRef.current) {
        const o = smoothWindow(p, 0.9, 0.96);
        ctaRef.current.style.opacity = o.toFixed(3);
        ctaRef.current.style.pointerEvents = o > 0.5 ? "auto" : "none";
        ctaRef.current.style.transform = `translateY(${((1 - o) * 12).toFixed(1)}px)`;
      }
      if (hairlineRef.current) {
        hairlineRef.current.style.transform = `scaleY(${p.toFixed(4)})`;
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      st.kill();
      io.disconnect();
    };
  }, []);

  const scrollToCreate = () => {
    document.getElementById("create")?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  };

  return (
    <section ref={sectionRef} aria-label="EVERMORE — a scroll-driven story" style={{ height: "560vh" }} className="relative">
      <div className="sticky top-0 overflow-hidden" style={{ height: "100svh" }}>
        {/* wordmark */}
        <header className="absolute left-6 top-6 z-30 sm:left-10 sm:top-8">
          <p className="font-mono text-[13px] tracking-[0.42em] text-[#F5EDF2]">EVERMORE</p>
          <p className="mt-1 font-mono text-[10px] tracking-[0.18em] text-[#9A8FA3]">{storyCopy.tagline}</p>
        </header>

        {/* progress hairline */}
        <div className="absolute right-5 top-1/2 z-30 hidden h-[26vh] w-px -translate-y-1/2 bg-white/10 sm:block" aria-hidden="true">
          <div ref={hairlineRef} className="h-full w-full origin-top bg-gradient-to-b from-[#FF365D] to-[#A56BFF]" style={{ transform: "scaleY(0)" }} />
        </div>

        {/* flowers */}
        <FlowerScene ref={flowerRef} flowers={DEFAULT_CONFIG.flowers} className="absolute inset-0 z-10" />

        {/* couple */}
        <div
          className="absolute left-1/2 z-20 -translate-x-1/2 bottom-[15svh] sm:bottom-[6svh]"
          style={{ width: "min(150vw, 1000px)" }}
        >
          <CoupleStage ref={coupleRef} beam={DEFAULT_CONFIG.beam} dance={DEFAULT_CONFIG.dance} reducedMotion={reducedMotion} />
        </div>

        {/* captions — first three share a slot below the ground line */}
        <div className="pointer-events-none absolute inset-x-0 bottom-[3svh] z-30 px-6 text-center">
          {CAPTIONS.slice(0, 3).map((c, i) => (
            <p
              key={c.text}
              ref={(el) => { captionRefs.current[i] = el; }}
              className={`absolute inset-x-0 ${i === 0 ? "bottom-20" : "bottom-0"} font-mono text-[12px] tracking-[0.22em] text-[#C9BDD2] sm:text-[13px]`}
              style={{ opacity: 0 }}
            >
              {c.text}
            </p>
          ))}
        </div>

        {/* dance caption + CTA stack */}
        <div className="absolute inset-x-0 bottom-[3svh] z-30 flex flex-col items-center gap-3 px-6 text-center">
          <p
            ref={(el) => { captionRefs.current[3] = el; }}
            className="pointer-events-none font-mono text-[12px] tracking-[0.22em] text-[#C9BDD2] sm:text-[13px]"
            style={{ opacity: 0 }}
          >
            {storyCopy.dance}
          </p>
          <div ref={ctaRef} style={{ opacity: 0, pointerEvents: "none" }}>
            <GlassButton onClick={scrollToCreate} glowColor="#FF365D" aria-label="Create Yours — open the creation studio">
              {storyCopy.createCta}
              <span aria-hidden="true" className="text-[#FF5EAB]">→</span>
            </GlassButton>
          </div>
        </div>

        {/* scroll hint */}
        <div ref={hintRef} className="absolute bottom-[3svh] left-1/2 z-30 -translate-x-1/2 text-center" aria-hidden="true">
          <p className="font-mono text-[10px] tracking-[0.3em] text-[#9A8FA3]">{storyCopy.scrollHint.toUpperCase()}</p>
          <div className="scroll-hint-line mx-auto mt-3 h-8 w-px bg-gradient-to-b from-[#FF365D]/70 to-transparent" />
        </div>
      </div>
    </section>
  );
}