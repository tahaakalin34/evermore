# EVERMORE

*A little universe for two.*

A scroll-driven romantic art experience: two genuinely ASCII-rendered flowers
(a pomegranate blossom and a burgundy rose), a couple whose eyes lock, a stream
of light from his heart, asymmetric eye-born hearts riding a cosmic beam, an
embrace, and a seamless infinite dance — followed by **Create Yours**, a
no-login studio, and a **Community** gallery.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts:

```bash
npm run build      # production build (also typechecks)
npm run start      # serve the production build
npm run typecheck  # tsc --noEmit
```

No environment variables are required. Without a backend the app runs in an
honest **demo mode**: the studio, live preview, drafts (localStorage) and
versioned share URLs (`?c=…`) all work, and the gallery shows curated studio
picks plus creations saved in your own browser — clearly labeled as local.

## Deploy to Vercel

1. Push this repository and import it in Vercel (framework preset: **Next.js**).
2. Build command `next build`, output handled automatically. No special config.
3. Optionally add environment variables (Project → Settings → Environment Variables):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Redeploy. With both variables present, Community switches to live mode.

## Optional Supabase backend (public gallery)

1. Create a Supabase project.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the SQL editor.
3. Copy the project URL and **anon** key into `.env.local` (see `.env.example`)
   or Vercel environment variables. Never use a service-role key client-side.

Behavior with Supabase configured:

- Public reads are restricted by RLS to `status = 'approved'`.
- Anyone can submit without an account; RLS forces new rows to `pending`.
- Approve submissions in the dashboard:
  `update public.creations set status = 'approved' where id = '…';`
- Client-side safeguards: input sanitization, length caps, a 30 s cooldown and
  a honeypot field. For heavier abuse, add an edge function / CAPTCHA in front
  of inserts.

## Personalization

All couple-specific copy and narrative timing lives in
[`src/lib/config/story-defaults.ts`](src/lib/config/story-defaults.ts).
The palette and default flower/beam identities live in
[`src/lib/config/design-tokens.ts`](src/lib/config/design-tokens.ts) and
[`src/lib/config/creation.ts`](src/lib/config/creation.ts) (`DEFAULT_CONFIG`).
No names or dates are invented — edit the placeholders when you have real ones.

## Architecture notes

- **Next.js App Router + TypeScript + Tailwind v4 + GSAP ScrollTrigger.**
  Supabase is accessed through plain REST `fetch` — no extra client dependency.
- **One config object** (`CreationConfig`, versioned + runtime-validated) drives
  the editor, live preview, draft, share URL and community records.
- **Flowers** are procedural polar fields sampled onto a character grid
  (`src/lib/flowers/flower-fields.ts`); glyphs stay upright while the flower
  rotates. A sprite atlas keeps frames cheap; DPR is capped; ~30 fps is enough
  for the slow rotation.
- **The couple** is an original SVG rig (`couple-stage.tsx`) animated
  imperatively; the effects canvas shares the same viewBox so the beam stays
  glued to eyes and chests at every size.
- **One rAF per visible stage**, paused offscreen via IntersectionObserver;
  ScrollTrigger, observers and renderers are all cleaned up on unmount.
- **Reduced motion**: still flowers, static beam composition, no autonomous
  loops; the story remains fully readable while scrolling.

## What needs your credentials

Only the public Community gallery persistence (Supabase URL + anon key).
Everything else works out of the box.