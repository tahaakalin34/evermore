"use client";

/**
 * Community — a curated digital gallery, no login.
 * Cards render real static ASCII thumbnails; Preview opens the full animated
 * system; Remix loads the creation into the studio. Backend status is always
 * truthful: demo mode says so, live submissions enter moderation.
 */

import * as React from "react";
import type { Creation } from "@/lib/config/creation";
import { FLOWER_LABELS, BEAM_ANIMATION_LABELS, BEAM_EFFECT_LABELS, DANCE_LABELS } from "@/lib/config/creation";
import { storyCopy } from "@/lib/config/story-defaults";
import { getRepository, isLive } from "@/lib/community/repository";
import { loadIntoStudio, onSubmitted } from "@/lib/studio-bridge";
import { GlassButton } from "@/components/ui/glass-button";
import { FlowerThumb, LivePreview } from "@/components/creator/live-preview";

function OriginChip({ creation }: { creation: Creation }) {
  if (creation.origin === "studio") {
    return <span className="rounded-full border border-[#A56BFF]/40 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#A56BFF]">studio pick</span>;
  }
  if (creation.origin === "local") {
    return <span className="rounded-full border border-white/15 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#9A8FA3]">local · this browser</span>;
  }
  return null;
}

function CreationCard({ creation, onPreview }: { creation: Creation; onPreview: () => void }) {
  const { config } = creation;
  return (
    <article className="group overflow-hidden rounded-2xl border border-white/8 bg-[#0A0712] transition-all duration-500 hover:border-white/20 hover:shadow-[0_0_36px_rgba(255,54,93,0.07)]">
      <FlowerThumb config={config} className="h-36" />
      <div aria-hidden="true" className="h-px w-full opacity-70"
        style={{ background: `linear-gradient(90deg, transparent, ${config.beam.primaryColor}, ${config.beam.secondaryColor}, transparent)` }} />
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-[14px] font-medium text-[#F5EDF2]">{creation.title ?? "Untitled universe"}</h3>
          <OriginChip creation={creation} />
        </div>
        <p className="mt-0.5 font-mono text-[10px] text-[#9A8FA3]">by {creation.creatorLabel}</p>
        <p className="mt-2 font-mono text-[10px] leading-relaxed text-[#5C5366]">
          {config.flowers.map((f) => FLOWER_LABELS[f.type]).join(" + ")}
          <br />
          {BEAM_ANIMATION_LABELS[config.beam.animation]} · {BEAM_EFFECT_LABELS[config.beam.effect]} · {DANCE_LABELS[config.dance]}
        </p>
        <div className="mt-3.5 flex gap-2">
          <GlassButton size="sm" variant="quiet" glowColor={config.beam.primaryColor} onClick={onPreview}
            aria-label={`Preview ${creation.title ?? "this creation"}`}>
            Preview
          </GlassButton>
          <GlassButton size="sm" variant="quiet" glowColor="#FF5EAB" onClick={() => loadIntoStudio(config)}
            aria-label={`Remix ${creation.title ?? "this creation"} in the studio`}>
            Remix
          </GlassButton>
        </div>
      </div>
    </article>
  );
}

function PreviewDialog({ creation, onClose }: { creation: Creation; onClose: () => void }) {
  const closeRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      previous?.focus();
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Preview of ${creation.title ?? "a community creation"}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92svh] w-full max-w-lg overflow-y-auto rounded-3xl border border-white/12 bg-[#0A0712] p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-[16px] font-medium text-[#F5EDF2]">{creation.title ?? "Untitled universe"}</h3>
            <p className="mt-0.5 font-mono text-[10px] text-[#9A8FA3]">by {creation.creatorLabel}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="rounded-full border border-white/15 px-3 py-1.5 font-mono text-[11px] text-[#9A8FA3] transition-colors hover:border-white/40 hover:text-[#F5EDF2] outline-none focus-visible:ring-2 focus-visible:ring-[#FF5EAB]"
          >
            esc ✕
          </button>
        </div>
        <LivePreview config={creation.config} className="mt-4" flowerHeight={170} />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-[10px] text-[#5C5366]">
            {DANCE_LABELS[creation.config.dance]} · {BEAM_EFFECT_LABELS[creation.config.beam.effect]}
          </p>
          <GlassButton size="sm" glowColor={creation.config.beam.primaryColor}
            onClick={() => {
              onClose();
              loadIntoStudio(creation.config);
            }}>
            Remix this
          </GlassButton>
        </div>
      </div>
    </div>
  );
}

export function CommunityGallery() {
  const [items, setItems] = React.useState<Creation[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [preview, setPreview] = React.useState<Creation | null>(null);

  const load = React.useCallback(async () => {
    setError(null);
    try {
      const list = await getRepository().list();
      setItems(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load the gallery.");
      setItems([]);
    }
  }, []);

  React.useEffect(() => {
    void load();
    return onSubmitted(() => void load());
  }, [load]);

  return (
    <section id="community" aria-label="Community gallery" className="relative mx-auto max-w-6xl px-5 pb-28 pt-8 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-t border-white/8 pt-16">
        <div>
          <p className="font-mono text-[11px] tracking-[0.3em] text-[#9A8FA3]">{storyCopy.communityKicker.toUpperCase()}</p>
          <h2 className="mt-3 text-[clamp(1.8rem,4vw,2.6rem)] font-semibold tracking-tight text-[#F5EDF2]">
            {storyCopy.communityHeading}
          </h2>
        </div>
        <p className="max-w-xs font-mono text-[10px] leading-relaxed text-[#5C5366]">
          {isLive
            ? "Public gallery · new submissions appear after review · no account needed"
            : "Demo mode — creations are stored in this browser. Connect Supabase (see README) to open a public gallery."}
        </p>
      </div>

      {items === null && !error && (
        <p className="mt-12 font-mono text-[11px] tracking-[0.2em] text-[#5C5366]" role="status">loading…</p>
      )}

      {error && (
        <div className="mt-12 text-center">
          <p className="font-mono text-[12px] text-[#FF365D]">{error}</p>
          <div className="mt-4">
            <GlassButton size="sm" variant="quiet" onClick={() => void load()}>Try again</GlassButton>
          </div>
        </div>
      )}

      {items !== null && items.length === 0 && !error && (
        <div className="mt-16 text-center">
          <p className="text-[clamp(2rem,6vw,3.5rem)] font-semibold text-[#F5EDF2]">nothing here yet</p>
          <p className="mt-2 font-mono text-[11px] tracking-[0.18em] text-[#9A8FA3]">be the first little universe</p>
          <div className="mt-6">
            <GlassButton size="sm" onClick={() => document.getElementById("create")?.scrollIntoView({ behavior: "smooth" })}>
              Create Yours
            </GlassButton>
          </div>
        </div>
      )}

      {items !== null && items.length > 0 && (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((creation) => (
            <CreationCard key={creation.id} creation={creation} onPreview={() => setPreview(creation)} />
          ))}
        </div>
      )}

      {preview && <PreviewDialog creation={preview} onClose={() => setPreview(null)} />}
    </section>
  );
}