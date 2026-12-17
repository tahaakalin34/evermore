/**
 * Community repository — clean adapter boundary.
 *
 * live: Supabase REST with the public anon key only. Reads are restricted to
 * approved rows by RLS; inserts are forced to `pending` (moderation) by RLS.
 * demo: honest local mode — curated studio seeds + this browser's localStorage.
 * Nothing pretends a server publish succeeded when no backend is configured.
 */

import {
  sanitizeConfig, sanitizeText, cloneConfig, TITLE_MAX, CREATOR_MAX,
  type Creation, type CreationConfig,
} from "@/lib/config/creation";
import { STORAGE_KEYS } from "@/lib/config/story-defaults";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const isLive = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export interface SubmitInput {
  title: string;
  creatorLabel: string;
  config: CreationConfig;
  /** honeypot — real visitors never fill this */
  website?: string;
}

export interface SubmitResult {
  mode: "local" | "pending";
  id: string;
}

export interface CommunityRepository {
  mode: "demo" | "live";
  list(): Promise<Creation[]>;
  submit(input: SubmitInput): Promise<SubmitResult>;
}

/* ------------------------------------------------------------------ */
/* Curated studio seeds — real, renderable configurations              */
/* ------------------------------------------------------------------ */

const STUDIO_SEEDS: Creation[] = [
  {
    id: "studio-first-light",
    createdAt: "2026-01-01T00:00:00Z",
    title: "First light",
    creatorLabel: "EVERMORE studio",
    origin: "studio",
    config: sanitizeConfig({
      version: 1,
      flowers: [
        { type: "pomegranate", color: "#f42f55", secondaryColor: "#ffb3c0" },
        { type: "rose", color: "#8b1e45", secondaryColor: "#ff5eab" },
      ],
      beam: { primaryColor: "#ff365d", secondaryColor: "#a56bff", animation: "stream", effect: "nebula" },
      dance: "slow-sway",
    }),
  },
  {
    id: "studio-wine-and-violet",
    createdAt: "2026-01-02T00:00:00Z",
    title: "Wine & violet",
    creatorLabel: "EVERMORE studio",
    origin: "studio",
    config: sanitizeConfig({
      version: 1,
      flowers: [{ type: "lotus", color: "#a56bff", secondaryColor: "#fff0f4" }],
      beam: { primaryColor: "#a56bff", secondaryColor: "#ff5eab", animation: "orbit", effect: "filaments" },
      dance: "gentle-waltz",
    }),
  },
  {
    id: "studio-slow-orbit",
    createdAt: "2026-01-03T00:00:00Z",
    title: "Slow orbit",
    creatorLabel: "EVERMORE studio",
    origin: "studio",
    config: sanitizeConfig({
      version: 1,
      flowers: [
        { type: "chrysanthemum", color: "#ff5eab", secondaryColor: "#ffd9a6" },
        { type: "pomegranate", color: "#ff365d", secondaryColor: "#ffc9e0" },
      ],
      beam: { primaryColor: "#ff365d", secondaryColor: "#5ec8ff", animation: "drift", effect: "stars" },
      dance: "close-embrace",
    }),
  },
  {
    id: "studio-ember-plasma",
    createdAt: "2026-01-04T00:00:00Z",
    title: "Ember plasma",
    creatorLabel: "EVERMORE studio",
    origin: "studio",
    config: sanitizeConfig({
      version: 1,
      flowers: [
        { type: "rose", color: "#5e1230", secondaryColor: "#ff5eab" },
        { type: "lotus", color: "#8d5cff", secondaryColor: "#ffd9a6" },
      ],
      beam: { primaryColor: "#f42f55", secondaryColor: "#ff9e7a", animation: "pulse", effect: "plasma" },
      dance: "gentle-waltz",
    }),
  },
];

/* ------------------------------------------------------------------ */
/* Local storage helpers                                               */
/* ------------------------------------------------------------------ */

function readLocal(): Creation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.localGallery);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, 40).flatMap((item): Creation[] => {
      if (typeof item !== "object" || item === null) return [];
      const r = item as Record<string, unknown>;
      if (typeof r.id !== "string" || typeof r.createdAt !== "string") return [];
      return [{
        id: r.id,
        createdAt: r.createdAt,
        title: sanitizeText(r.title, TITLE_MAX) || null,
        creatorLabel: sanitizeText(r.creatorLabel, CREATOR_MAX) || "Anonymous",
        config: sanitizeConfig(r.config),
        origin: "local",
      }];
    });
  } catch {
    return [];
  }
}

function writeLocal(items: Creation[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.localGallery, JSON.stringify(items.slice(0, 40)));
  } catch {
    /* storage full / blocked — submission still shown for this session */
  }
}

function checkCooldown() {
  try {
    const last = Number(localStorage.getItem(STORAGE_KEYS.lastSubmit) ?? 0);
    if (Date.now() - last < 30_000) {
      throw new Error("Please wait a moment before submitting again.");
    }
    localStorage.setItem(STORAGE_KEYS.lastSubmit, String(Date.now()));
  } catch (e) {
    if (e instanceof Error && e.message.startsWith("Please wait")) throw e;
  }
}

function validateInput(input: SubmitInput): SubmitInput {
  if (input.website) throw new Error("Submission rejected.");
  const config = sanitizeConfig(input.config);
  if (JSON.stringify(config).length > 4096) throw new Error("Configuration too large.");
  return {
    title: sanitizeText(input.title, TITLE_MAX),
    creatorLabel: sanitizeText(input.creatorLabel, CREATOR_MAX) || "Anonymous",
    config,
  };
}

/* ------------------------------------------------------------------ */
/* Adapters                                                            */
/* ------------------------------------------------------------------ */

const localRepository: CommunityRepository = {
  mode: "demo",
  async list() {
    const local = readLocal();
    return [...local, ...STUDIO_SEEDS].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async submit(raw) {
    checkCooldown();
    const input = validateInput(raw);
    const creation: Creation = {
      id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `local-${Date.now()}`,
      createdAt: new Date().toISOString(),
      title: input.title || null,
      creatorLabel: input.creatorLabel,
      config: cloneConfig(input.config),
      origin: "local",
    };
    writeLocal([creation, ...readLocal()]);
    return { mode: "local", id: creation.id };
  },
};

async function supabaseFetch(path: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) throw new Error(`Community request failed (${res.status}).`);
  return res;
}

const liveRepository: CommunityRepository = {
  mode: "live",
  async list() {
    const res = await supabaseFetch(
      "creations?select=id,created_at,title,creator_label,config&status=eq.approved&order=created_at.desc&limit=60",
    );
    const rows: unknown = await res.json();
    if (!Array.isArray(rows)) return [];
    return rows.flatMap((row): Creation[] => {
      if (typeof row !== "object" || row === null) return [];
      const r = row as Record<string, unknown>;
      if (typeof r.id !== "string") return [];
      return [{
        id: r.id,
        createdAt: typeof r.created_at === "string" ? r.created_at : new Date().toISOString(),
        title: sanitizeText(r.title, TITLE_MAX) || null,
        creatorLabel: sanitizeText(r.creator_label, CREATOR_MAX) || "Anonymous",
        config: sanitizeConfig(r.config),
        origin: "community",
      }];
    });
  },
  async submit(raw) {
    checkCooldown();
    const input = validateInput(raw);
    const res = await supabaseFetch("creations", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        title: input.title || null,
        creator_label: input.creatorLabel,
        config: input.config,
        status: "pending",
      }),
    });
    const rows: unknown = await res.json();
    const id = Array.isArray(rows) && rows[0] && typeof rows[0] === "object" && "id" in rows[0]
      ? String((rows[0] as Record<string, unknown>).id)
      : "submitted";
    return { mode: "pending", id };
  },
};

export function getRepository(): CommunityRepository {
  return isLive ? liveRepository : localRepository;
}