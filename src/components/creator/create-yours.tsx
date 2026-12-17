"use client";

/**
 * Create Yours — the no-login studio.
 * One CreationConfig drives everything: controls, live preview, draft,
 * share URL and community submission. Curated options only; every control
 * is real, keyboard-accessible and updates the preview immediately.
 */

import * as React from "react";
import {
  DEFAULT_CONFIG, cloneConfig, sanitizeConfig, decodeConfig, encodeConfig, buildShareUrl, randomConfig,
  FLOWER_TYPES, FLOWER_LABELS, FLOWER_NOTES, BEAM_ANIMATIONS, BEAM_ANIMATION_LABELS,
  BEAM_EFFECTS, BEAM_EFFECT_LABELS, DANCE_PRESETS, DANCE_LABELS, DANCE_NOTES,
  TITLE_MAX, CREATOR_MAX,
  type CreationConfig, type FlowerType, type BeamAnimation, type BeamEffect, type DancePreset,
} from "@/lib/config/creation";
import { flowerPalette } from "@/lib/config/design-tokens";
import { storyCopy, STORAGE_KEYS } from "@/lib/config/story-defaults";
import { getRepository, isLive } from "@/lib/community/repository";
import { onRemix, notifySubmitted } from "@/lib/studio-bridge";
import { GlassSurface } from "@/components/ui/glass-surface";
import { GlassButton } from "@/components/ui/glass-button";
import { ColorPicker } from "@/components/ui/color-picker";
import { LayeredText } from "@/components/ui/layered-text";
import { LivePreview } from "@/components/creator/live-preview";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

type ColorTarget = "primary" | "secondary";

const headingLines = [
  { top: "", bottom: "CREATE" },
  { top: "CREATE", bottom: "YOURS" },
  { top: "YOURS", bottom: "" },
];

function PresetButton({ active, onClick, children, note }: {
  active: boolean; onClick: () => void; children: React.ReactNode; note?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-xl border px-3.5 py-2.5 text-left transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-[#FF5EAB] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060509] ${
        active
          ? "border-[#FF365D]/60 bg-[#FF365D]/10 text-[#F5EDF2] shadow-[0_0_18px_rgba(255,54,93,0.12)]"
          : "border-white/10 bg-white/[0.02] text-[#9A8FA3] hover:border-white/25 hover:text-[#F5EDF2]"
      }`}
    >
      <span className="block text-[13px] font-medium">{children}</span>
      {note && <span className="mt-0.5 block font-mono text-[10px] leading-snug text-[#5C5366]">{note}</span>}
    </button>
  );
}

function TargetChips({ target, setTarget, primary, secondary, idPrefix }: {
  target: ColorTarget; setTarget: (t: ColorTarget) => void; primary: string; secondary: string; idPrefix: string;
}) {
  return (
    <div role="group" aria-label="Which color to edit" className="flex gap-2">
      {(["primary", "secondary"] as const).map((t) => (
        <button
          key={t}
          type="button"
          id={`${idPrefix}-${t}`}
          aria-pressed={target === t}
          onClick={() => setTarget(t)}
          className={`flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#FF5EAB] ${
            target === t ? "border-white/35 text-[#F5EDF2]" : "border-white/10 text-[#5C5366] hover:text-[#9A8FA3]"
          }`}
        >
          <span aria-hidden="true" className="h-3 w-3 rounded-full border border-white/25" style={{ background: t === "primary" ? primary : secondary }} />
          {t === "primary" ? "Main" : "Edge light"}
        </button>
      ))}
    </div>
  );
}

export function CreateYours() {
  const reducedMotion = useReducedMotion();
  const [config, setConfig] = React.useState<CreationConfig>(() => cloneConfig(DEFAULT_CONFIG));
  const [notice, setNotice] = React.useState<string | null>(null);
  const [flowerTargets, setFlowerTargets] = React.useState<ColorTarget[]>(["primary", "primary"]);
  const [beamTarget, setBeamTarget] = React.useState<ColorTarget>("primary");
  const [title, setTitle] = React.useState("");
  const [creator, setCreator] = React.useState("");
  const [website, setWebsite] = React.useState(""); // honeypot
  const [publishMsg, setPublishMsg] = React.useState<string | null>(null);
  const [publishing, setPublishing] = React.useState(false);
  const draftTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const hydrated = React.useRef(false);

  /* hydrate: shared URL wins over local draft */
  React.useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const encoded = params.get("c");
      if (encoded) {
        const decoded = decodeConfig(encoded);
        if (decoded) {
          setConfig(decoded);
          setNotice("Shared configuration loaded — remix it freely.");
          hydrated.current = true;
          return;
        }
        setNotice("That share link was unreadable — starting from the original.");
      }
      const draft = localStorage.getItem(STORAGE_KEYS.draft);
      if (draft) {
        setConfig(sanitizeConfig(JSON.parse(draft)));
        setNotice("Draft restored from this browser.");
      }
    } catch {
      /* private mode etc. — defaults are fine */
    }
    hydrated.current = true;
  }, []);

  /* remix from community */
  React.useEffect(() => onRemix((cfg) => {
    setConfig(sanitizeConfig(cfg));
    setNotice("Remixed into the studio — make it yours.");
    setPublishMsg(null);
  }), []);

  /* autosave draft (debounced) */
  React.useEffect(() => {
    if (!hydrated.current) return;
    if (draftTimer.current) clearTimeout(draftTimer.current);
    draftTimer.current = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEYS.draft, JSON.stringify(config));
      } catch { /* ignore */ }
    }, 400);
    return () => {
      if (draftTimer.current) clearTimeout(draftTimer.current);
    };
  }, [config]);

  const patchFlower = (idx: number, patch: Partial<CreationConfig["flowers"][number]>) => {
    setConfig((c) => {
      const next = cloneConfig(c);
      next.flowers[idx] = { ...next.flowers[idx], ...patch };
      return next;
    });
  };

  const changeType = (idx: number, type: FlowerType) => {
    const pal = flowerPalette[type];
    patchFlower(idx, { type, color: pal.primary, secondaryColor: pal.secondary });
  };

  const patchBeam = (patch: Partial<CreationConfig["beam"]>) => {
    setConfig((c) => ({ ...cloneConfig(c), beam: { ...c.beam, ...patch } }));
  };

  const share = async () => {
    const url = buildShareUrl(config);
    try {
      window.history.replaceState(null, "", `?c=${encodeConfig(config)}#create`);
      await navigator.clipboard.writeText(url);
      setNotice("Share link copied — it restores this exact configuration.");
    } catch {
      setNotice("Copy this link: " + url);
    }
  };

  const publish = async () => {
    setPublishing(true);
    setPublishMsg(null);
    try {
      const result = await getRepository().submit({ title, creatorLabel: creator, config, website });
      if (result.mode === "local") {
        setPublishMsg("Saved to your local gallery below — stored in this browser only.");
      } else {
        setPublishMsg("Submitted for review — it will appear in the public gallery once approved.");
      }
      setTitle("");
      notifySubmitted();
    } catch (e) {
      setPublishMsg(e instanceof Error ? e.message : "Something went wrong — please try again.");
    } finally {
      setPublishing(false);
    }
  };

  const summary = [
    config.flowers.map((f) => FLOWER_LABELS[f.type]).join(" + "),
    `${BEAM_ANIMATION_LABELS[config.beam.animation]} · ${BEAM_EFFECT_LABELS[config.beam.effect]}`,
    DANCE_LABELS[config.dance],
  ].join("  —  ");

  return (
    <section id="create" aria-label="Create Yours — creation studio" className="relative mx-auto max-w-6xl scroll-mt-6 px-5 py-24 sm:px-8 sm:py-32">
      <p className="font-mono text-[11px] tracking-[0.3em] text-[#9A8FA3]">{storyCopy.createKicker.toUpperCase()}</p>
      <div className="mt-4">
        <LayeredText lines={headingLines} reducedMotion={reducedMotion} className="text-[#F5EDF2]" />
      </div>
      <p className="mt-5 max-w-md text-[14px] leading-relaxed text-[#9A8FA3]">
        Choose the flowers, the light between two people, and the way they move.
        No account, no code — just your little universe.
      </p>

      <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        {/* ---------------- controls ---------------- */}
        <div className="space-y-5">
          {/* flowers */}
          <GlassSurface className="p-5 sm:p-6">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#C9BDD2]">Flowers</h3>
            <div className="mt-4 space-y-6">
              {config.flowers.map((flower, idx) => (
                <div key={idx} className={idx > 0 ? "border-t border-white/8 pt-6" : ""}>
                  <div className="flex items-center gap-3">
                    <label htmlFor={`flower-type-${idx}`} className="sr-only">Flower {idx + 1} species</label>
                    <select
                      id={`flower-type-${idx}`}
                      value={flower.type}
                      onChange={(e) => changeType(idx, e.target.value as FlowerType)}
                      className="w-full rounded-lg border border-white/12 bg-[#0D0A13] px-3 py-2.5 text-[13px] text-[#F5EDF2] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#FF5EAB]"
                    >
                      {FLOWER_TYPES.map((t) => (
                        <option key={t} value={t}>{FLOWER_LABELS[t]}</option>
                      ))}
                    </select>
                    {config.flowers.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Remove flower ${idx + 1}`}
                        onClick={() => setConfig((c) => ({ ...cloneConfig(c), flowers: c.flowers.filter((_, i) => i !== idx) }))}
                        className="shrink-0 rounded-full border border-white/12 px-3 py-2 font-mono text-[11px] text-[#9A8FA3] transition-colors hover:border-[#FF365D]/50 hover:text-[#FF365D] outline-none focus-visible:ring-2 focus-visible:ring-[#FF5EAB]"
                      >
                        remove
                      </button>
                    )}
                  </div>
                  <p className="mt-1.5 font-mono text-[10px] text-[#5C5366]">{FLOWER_NOTES[flower.type]}</p>
                  <div className="mt-3">
                    <TargetChips
                      idPrefix={`flower-${idx}`}
                      target={flowerTargets[idx] ?? "primary"}
                      setTarget={(t) => setFlowerTargets((prev) => prev.map((v, i) => (i === idx ? t : v)))}
                      primary={flower.color}
                      secondary={flower.secondaryColor}
                    />
                  </div>
                  <div className="mt-3">
                    <ColorPicker
                      id={`flower-${idx}-${flowerTargets[idx] ?? "primary"}`}
                      label={flowerTargets[idx] === "secondary" ? "Edge light" : "Petal color"}
                      value={(flowerTargets[idx] ?? "primary") === "primary" ? flower.color : flower.secondaryColor}
                      onChange={(hex) => patchFlower(idx, (flowerTargets[idx] ?? "primary") === "primary" ? { color: hex } : { secondaryColor: hex })}
                    />
                  </div>
                </div>
              ))}
              {config.flowers.length < 2 && (
                <GlassButton size="sm" variant="quiet" glowColor="#A56BFF"
                  onClick={() => {
                    const used = config.flowers[0].type;
                    const nextType = FLOWER_TYPES.find((t) => t !== used) ?? "rose";
                    const pal = flowerPalette[nextType];
                    setConfig((c) => ({ ...cloneConfig(c), flowers: [...c.flowers, { type: nextType, color: pal.primary, secondaryColor: pal.secondary }] }));
                  }}>
                  + Add a second flower
                </GlassButton>
              )}
            </div>
          </GlassSurface>

          {/* beam */}
          <GlassSurface className="p-5 sm:p-6">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#C9BDD2]">Cosmic connection</h3>
            <div className="mt-4">
              <TargetChips
                idPrefix="beam"
                target={beamTarget}
                setTarget={setBeamTarget}
                primary={config.beam.primaryColor}
                secondary={config.beam.secondaryColor}
              />
            </div>
            <div className="mt-3">
              <ColorPicker
                id={`beam-${beamTarget}`}
                label={beamTarget === "primary" ? "Beam core" : "Glow / fringe"}
                value={beamTarget === "primary" ? config.beam.primaryColor : config.beam.secondaryColor}
                onChange={(hex) => patchBeam(beamTarget === "primary" ? { primaryColor: hex } : { secondaryColor: hex })}
              />
            </div>
            <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#9A8FA3]">Animation</p>
            <div className="mt-2 grid grid-cols-2 gap-2" role="group" aria-label="Beam animation preset">
              {BEAM_ANIMATIONS.map((a: BeamAnimation) => (
                <PresetButton key={a} active={config.beam.animation === a} onClick={() => patchBeam({ animation: a })}>
                  {BEAM_ANIMATION_LABELS[a]}
                </PresetButton>
              ))}
            </div>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-[#9A8FA3]">Visual effect</p>
            <div className="mt-2 grid grid-cols-2 gap-2" role="group" aria-label="Beam visual effect preset">
              {BEAM_EFFECTS.map((ef: BeamEffect) => (
                <PresetButton key={ef} active={config.beam.effect === ef} onClick={() => patchBeam({ effect: ef })}>
                  {BEAM_EFFECT_LABELS[ef]}
                </PresetButton>
              ))}
            </div>
          </GlassSurface>

          {/* dance */}
          <GlassSurface className="p-5 sm:p-6">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#C9BDD2]">Dance</h3>
            <div className="mt-3 grid gap-2" role="group" aria-label="Dance preset">
              {DANCE_PRESETS.map((d: DancePreset) => (
                <PresetButton key={d} active={config.dance === d} note={DANCE_NOTES[d]}
                  onClick={() => setConfig((c) => ({ ...cloneConfig(c), dance: d }))}>
                  {DANCE_LABELS[d]}
                </PresetButton>
              ))}
            </div>
          </GlassSurface>

          {/* actions */}
          <div className="flex flex-wrap items-center gap-3">
            <GlassButton onClick={share} glowColor={config.beam.primaryColor}>Share</GlassButton>
            <GlassButton variant="quiet" glowColor="#A56BFF" size="sm" onClick={() => { setConfig(randomConfig()); setNotice("A new constellation, chosen for you."); }}>
              Randomize
            </GlassButton>
            <GlassButton variant="quiet" glowColor="#FF5EAB" size="sm" onClick={() => { setConfig(cloneConfig(DEFAULT_CONFIG)); setNotice("Reset to the original palette."); }}>
              Reset
            </GlassButton>
          </div>

          {/* publish */}
          <GlassSurface className="p-5 sm:p-6">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#C9BDD2]">Publish</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="publish-title" className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9A8FA3]">Title (optional)</label>
                <input id="publish-title" type="text" maxLength={TITLE_MAX} value={title} onChange={(e) => setTitle(e.target.value)}
                  placeholder="a name for this universe"
                  className="mt-1.5 w-full rounded-lg border border-white/12 bg-white/[0.03] px-3 py-2.5 text-[13px] text-[#F5EDF2] placeholder:text-[#5C5366] outline-none focus-visible:ring-2 focus-visible:ring-[#FF5EAB]" />
              </div>
              <div>
                <label htmlFor="publish-creator" className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9A8FA3]">Your label (optional)</label>
                <input id="publish-creator" type="text" maxLength={CREATOR_MAX} value={creator} onChange={(e) => setCreator(e.target.value)}
                  placeholder="Anonymous"
                  className="mt-1.5 w-full rounded-lg border border-white/12 bg-white/[0.03] px-3 py-2.5 text-[13px] text-[#F5EDF2] placeholder:text-[#5C5366] outline-none focus-visible:ring-2 focus-visible:ring-[#FF5EAB]" />
              </div>
            </div>
            {/* honeypot — hidden from people, irresistible to bots */}
            <input type="text" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off"
              aria-hidden="true" name="website" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <GlassButton onClick={publish} disabled={publishing} glowColor="#FF5EAB" size="sm">
                {publishing ? "Saving…" : isLive ? "Submit to community" : "Save to local gallery"}
              </GlassButton>
              <p className="font-mono text-[10px] leading-relaxed text-[#5C5366]">
                {isLive ? "No account needed. Submissions appear after review." : "Demo mode: saved only in this browser."}
              </p>
            </div>
            {publishMsg && <p role="status" className="mt-3 font-mono text-[11px] leading-relaxed text-[#C9BDD2]">{publishMsg}</p>}
          </GlassSurface>
        </div>

        {/* ---------------- preview ---------------- */}
        <div className="h-fit lg:sticky lg:top-8">
          <LivePreview config={config} />
          <p className="mt-3 font-mono text-[10px] leading-relaxed tracking-[0.08em] text-[#5C5366]">{summary}</p>
          <div aria-live="polite" className="mt-2 min-h-[1.5rem]">
            {notice && <p className="font-mono text-[11px] text-[#FF5EAB]">{notice}</p>}
          </div>
          <p className="mt-1 font-mono text-[10px] text-[#5C5366]">draft autosaves in this browser · sharing needs no account</p>
        </div>
      </div>
    </section>
  );
}