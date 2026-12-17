# EVERMORE — Project Brief & Product Specification

> **Working title:** EVERMORE  
> **Tagline direction:** *A little universe for two.*  
> **Product type:** Scroll-driven romantic interactive experience + no-login creation studio + community gallery.  
> **Primary deployment target:** Vercel  
> **Document purpose:** Source of truth for product intent, visual direction, UX, interaction, technical architecture, and quality expectations.

---

## 1. Product idea

EVERMORE begins as a deeply personal, cinematic website made for one couple. It opens with two flowers rendered from ASCII characters, then tells a visual story about two people whose attention, hearts, and movement gradually connect. As the visitor scrolls, the scene evolves from distant eye contact into a cosmic connection, an embrace, and an endless slow dance.

At the end of the personal story, the experience opens into **Create Yours**: a no-login studio where anyone can remix the visual language using a curated set of flowers, flower colors, cosmic beam colors, beam animations/effects, and dance styles. Creations can be shared and, when the backend is configured, submitted to a public Community gallery.

This should feel like a piece of digital art first and a web product second. The interface must be modern and usable, but it must never overpower the emotional centerpiece.

### Product principles

1. **Emotion before interface.** Avoid dashboards, busy navigation, generic SaaS layouts, or excessive explanatory copy.
2. **ASCII is a real visual medium here.** Flowers should genuinely be composed from glyphs, not merely have an ASCII label placed over a stock flower image.
3. **High contrast, not low contrast.** The foundation is near-black. Accent colors should feel vivid, luminous, and intentional.
4. **Motion has a narrative.** Every movement should have a reason and a relationship to scroll position or the emotional progression.
5. **Customization is curated.** Users select from authored options. They are not expected to code or build arbitrary animation graphs.
6. **Progressive enhancement.** The story must remain understandable and attractive on mobile, slower devices, and reduced-motion settings.
7. **No account wall.** The experience, editor, preview, and sharing flow must not require sign-in.

---

## 2. Required experience and page flow

Build this as one cohesive, vertically scrolling experience. Do not turn it into a multi-page marketing site. The core sequence is:

1. **Opening / Flower scene**
2. **The two characters appear**
3. **Eye contact and heart connection**
4. **Approach and embrace**
5. **Infinite dance**
6. **Create Yours**
7. **Community**

The story should occupy the upper part of the page. The creation studio and community appear after the story, not in a separate login flow.

### 2.1 Opening — ASCII flower composition

- Start with a dramatic, nearly pitch-black background. Use a very subtle texture only if it improves depth; avoid obvious noisy overlays or a generic falling-matrix background.
- Feature two distinct flowers as the dominant visual: **a pomegranate blossom (nar çiçeği)** and **a deep burgundy rose**.
- Both flowers must be constructed from ASCII / monospace glyphs, dots, or character-grid marks. The flower silhouettes should be recognizable and carefully shaped, with petal structure, depth, and intentional negative space. Do not use emoji, stock photos, or a plain Unicode flower symbol as the main artwork.
- Position the flower arrangement slightly diagonally across the viewport, with a considered editorial composition rather than two centered icons.
- Each flower should rotate slowly around its own axis. The motion should feel elegant and weighty, not like a fast loading spinner. Add subtle depth/parallax or perspective where technically sensible.
- Give the two flowers separate but harmonious color identities. The pomegranate blossom can be a vivid warm crimson / pomegranate red; the rose can be a dark wine / burgundy with brighter edge highlights. These are starting directions, not immutable hex values.
- Use controlled bloom, glow, and glyph brightness variation to create volume. Keep the surrounding black genuinely dark so the flower forms read clearly.
- The opening should communicate quality immediately. Avoid unnecessary buttons, cards, navbars, or text competing with the flowers.

**Important implementation freedom:** Choose the best rendering approach (Canvas 2D, SVG, WebGL/Three.js, or a hybrid). The result matters more than the library. If using Canvas/WebGL, account for resizing, device pixel ratio, cleanup, and mobile performance. Prefer generated geometry / glyph rendering over external flower imagery.

### 2.2 The couple — character reveal

As the visitor scrolls, transition gradually from the flowers to two original stylized characters:

- **Female character:** visibly shorter than the male character, short hair, delicate/compact silhouette. The hairstyle must read clearly as short hair.
- **Male character:** broader body frame / shoulders, visibly larger build than the female character.
- Both characters should be attractive, emotionally expressive, and visually coherent with the ASCII/cosmic aesthetic. They do not need photorealistic faces. A refined 2D illustration, vector character design, or dimensional silhouette approach is acceptable.
- Their eyes must clearly meet. Make the gaze direction legible: the male character's eyes are locked onto the female character's eyes. Avoid characters simply facing the camera or looking past one another.
- Keep the characters original. Do not use stock images, random people photos, emoji, or unrelated character packs.
- Their scale and pose must remain clear on both desktop and mobile.

### 2.3 Heart from the male character's chest

- A continuous, repeating stream of energy begins around the male character's chest / heart position.
- It should travel toward the female character or form an elegant connecting flow between them.
- It should feel like a living pulse or stream, not a static straight laser.
- Use particles, fine filaments, small light fragments, and a subtle intensity rhythm. The flow can pulse in a gentle repeating cycle.
- The effect should be visually tied to the male character's heart area. Do not let the source float away from the body during responsive resizing.

### 2.4 Eye-born asymmetric hearts and cosmic beam

- Small, distinctively asymmetric heart forms should emerge slowly from the eye area / gaze line. The visual reference is a stylized hand-drawn heart with one side sharper/smaller and the other side rounder/larger. Treat this as a shape-language reference, not a rigid cultural claim.
- The hearts should travel gracefully along the gaze / connection path and feel like luminous objects in space.
- Their color and light should suggest a **cosmic galaxy / nebula**: a vivid gradient with a luminous core, colored fringes, soft glow, and delicate star-like particles.
- Keep the effect romantic and refined rather than looking like a weapon laser, sci-fi combat beam, or loud gaming RGB effect.
- The default palette may combine crimson, magenta, violet, and a restrained pale highlight. The creator will later be able to choose the beam's colors and visual preset.
- The beam should have a continuous, looping animation while this scene is active.

### 2.5 Approach, embrace, and dance

- Scrolling should gradually bring the characters closer. The emotional transition should feel smooth and intentional.
- The couple slowly moves into an embrace. Preserve readable body silhouettes and avoid awkward limb intersections.
- The embrace transitions into a slow, intimate dance.
- Once the visitor reaches the dance portion, the dance should become an **independent infinite loop**. It must not require the user to keep scrolling to see movement.
- The loop should be seamless: no visible jump, snap, teleport, or sudden reset.
- Give the dance enough life to feel continuous (gentle body sway, weight shift, subtle rotation, hair/clothing secondary motion if appropriate), but avoid exaggerated choreography.
- If the visitor scrolls back above the transition, restore the narrative state coherently. Do not leave duplicate loops or multiple animation instances running.

### 2.6 Create Yours

After the dance story, provide a clear, beautiful **Create Yours** entry point. Keep the phrase “Create Yours” as the main CTA label unless a stronger naming treatment is proposed without losing recognizability.

The studio must let visitors customize the same authored visual system. The options should include:

**Flowers**
- Choose one or more flowers from a curated collection.
- Choose flower species / design variant.
- Choose each selected flower's color, ideally with separate controls where relevant.
- The initial featured flowers are pomegranate blossom and burgundy rose.
- Add a small number of additional varieties only if each has a distinct, well-rendered ASCII design. Do not fill the menu with low-quality placeholders.

**Cosmic connection / beam**
- Main beam color.
- Secondary / glow color where supported.
- Beam animation preset (for example: flowing stream, orbiting, pulse, drifting particles, or another polished set chosen by the designer).
- Beam visual effect preset (for example: nebula glow, star particles, soft plasma, or fine filaments).
- The presets must be meaningfully different, not just different labels attached to the same animation.

**Dance**
- Select among a curated set of implemented dance / couple-motion presets (for example: slow sway, gentle waltz, close embrace loop). Only expose presets that genuinely work.

**Preview and actions**
- Show a live preview that updates as settings change.
- Provide reset-to-default and randomize actions if they can be implemented cleanly.
- Provide a share action that creates a stable, shareable URL for the selected configuration.
- Provide a publish-to-community action. No login or account creation should be required.
- Use an elegant, compact editor. The controls are supporting the artwork, not the main attraction.

### 2.7 Community

- A public gallery of user-created flower / beam / dance combinations.
- No sign-in or login screen.
- Each card should show a small animated or static preview, creator label (anonymous is acceptable), selected flowers, and a concise visual summary.
- Visitors can open a community creation and preview it in the same visual system.
- A lightweight “remix” action should load that creation into Create Yours, allowing the visitor to modify it.
- Sort / filter options can be minimal at first (for example: latest and popular) and should not be added unless they work.
- Design the community to feel like a curated digital gallery, not a generic social feed.

**Backend behavior:** If Supabase is configured, store creations and retrieve approved/public items. Since there is no login, do not expose service-role keys or create a fake authentication flow. Use safe public insert/select policies, input validation, and basic rate limiting / anti-spam mitigation where feasible. Prefer new submissions to enter a moderation state such as `pending`, while the public gallery only displays `approved` items. If backend credentials are not yet available, the app must still run in a clear local/demo mode: local preview, local draft persistence, and shareable configuration URLs should work. Do not pretend a community publish was permanently saved when it was not.

---

## 3. Visual direction

### 3.1 Overall aesthetic

A blend of:
- modern editorial web design,
- expressive ASCII / terminal typography,
- digital botanical art,
- cosmic light and subtle nebula imagery,
- restrained glass surfaces for selected controls,
- precise spacing and premium interaction design.

The result should feel intimate, artistic, contemporary, and high quality. Avoid looking like a generic AI-generated landing page, a gaming dashboard, a cyberpunk HUD, or a generic developer portfolio.

### 3.2 Background and palette rules

**Non-negotiable:** the primary page background must stay very dark and strongly contrasted. Use a near-black foundation such as `#050505`, `#070609`, or another considered near-black. The exact values may be changed by the designer / Qwen.

The colors below are starting directions only. Qwen is explicitly free to refine the palette for the strongest contrast and harmony:

- pomegranate / bright crimson: e.g. `#F42F55`, `#FF365D`
- burgundy / wine: e.g. `#781A3A`, `#8B1E45`
- rose / hot pink: e.g. `#FF5EAB`, `#F04B9A`
- cosmic violet: e.g. `#A56BFF`, `#8D5CFF`
- luminous pale highlight: e.g. `#FFF0F4`, `#F8EAF2`
- optional cool counter-accent: restrained electric blue / cyan only if it improves the cosmic effect.

Do not force muted pastel pink and botanical green throughout the app. The earlier pastel-pink / green sample palette is not a fixed requirement. Use lively, saturated accent colors against black, but balance them carefully so they remain elegant and not oversaturated.

### 3.3 Color system must be configurable

- Define colors as centralized design tokens / CSS variables.
- The opening story has a polished default palette.
- Create Yours exposes the relevant flower and beam colors to the user.
- Changing a color must update the live preview immediately.
- Include preset swatches and a proper color picker / HEX input. The user must be able to select a value precisely, not only from fixed swatches.
- Validate HEX input, preserve contrast, and handle invalid values gracefully.

### 3.4 Typography

- Pair a refined sans-serif for interface copy with a legible monospace for ASCII / technical details.
- Typography should be expressive but restrained. Avoid excessive huge headings.
- Layered / offset text may be used sparingly for a title or section transition if it supports the design.
- Keep paragraphs short. The story is primarily visual.

### 3.5 Surfaces and controls

- Most of the experience should remain open and dark, not boxed into cards.
- Use thin borders and low-opacity surfaces where useful.
- Glassmorphism is an accent for selected buttons, floating controls, or editor surfaces. It should not cover the characters, flowers, or cosmic effects.
- Keep surfaces readable and accessible. Do not use a bright white glass panel on the dark story canvas.
- Add polished hover / focus / pressed states and subtle transitions.

---

## 4. Uploaded visual references — how to use them

The three supplied images are **component / interaction references**, not a color palette or a complete site design. Adapt them to EVERMORE's near-black, vivid, romantic visual system.

### Reference 01 — `01-color-picker-reference.webp`

A color picker with a two-dimensional saturation/value canvas, hue slider, current swatch, and HEX field.

Use it as the functional reference for Create Yours:
- adapt to dark mode;
- use near-black surfaces and subtle borders;
- make the hue track vivid;
- retain a clear current-color swatch;
- support direct HEX entry;
- make the canvas and sliders keyboard-accessible where possible;
- update the preview immediately.

Do not reproduce its light-gray panel or its default blue color. The color itself must be controlled by the visitor.

### Reference 02 — `02-minimal-404-reference.webp`

A very minimal 404 page on a pure black background with a large centered numeric title, restrained supporting copy, and two simple actions.

Use only as a reference for the site's **not-found / empty / unavailable states**: strong hierarchy, black canvas, centered composition, minimal copy, and clear actions. Do not insert a 404 page into the main story or imitate the exact large “404” on the homepage.

### Reference 03 — `03-glowing-cta-reference.webp`

A dark, pill-shaped “Get Started” CTA with a subtle warm inner glow, thin outline, and restrained light detail.

Use it as an interaction reference for the main Create Yours CTA or editor actions:
- preserve the premium pill silhouette and quiet glow;
- recolor the glow to match the live palette (crimson / rose / violet, not necessarily orange-brown);
- keep text crisp and readable;
- add good hover / focus / pressed states;
- avoid excessive bloom or a generic neon button look.

### Additional supplied 21st.dev component references

The user supplied two React component ideas / code snippets:

1. **Liquid Glass component family:** `GlassEffect`, `GlassDock`, `GlassButton`, and `GlassFilter`.
2. **LayeredText:** a GSAP-powered layered / offset typography hover animation.

Use these as implementation and visual references, not as a requirement to reproduce every demo detail.

- Adapt the useful glass wrapper / button treatment into clean reusable components under `src/components/ui/` (or the appropriate shadcn UI path).
- The social `GlassDock` demo icons (Claude, Finder, ChatGPT, Maps, Safari, Steam), external X link, and unrelated moving background image are not part of EVERMORE. Do not include them.
- Do not reuse random CDN demo assets or external social links.
- The SVG distortion filter may be expensive or inconsistent across browsers. Use it only if it is visually valuable and tested; a CSS backdrop-filter / layered translucent surface is an acceptable, often better, alternative.
- Adapt `LayeredText` only where the effect serves the design. It is optional, not a reason to force huge text into every section.
- Fix TypeScript issues, use proper refs and cleanup, and make all animation effects safe on unmount.

---

## 5. Interaction and motion specification

### 5.1 Scroll choreography

Use a scroll-driven narrative stage (a pinned / sticky scene is acceptable) with enough scroll distance for the story to breathe. The visitor should feel that scrolling reveals the story progressively.

Suggested state progression:

| Narrative state | Visual behavior | Trigger / behavior |
|---|---|---|
| `flowers` | Two ASCII flowers rotate independently at a slight diagonal | Initial state; subtle autonomous loop |
| `reveal` | Flowers recede / transition; couple appears | Early scroll |
| `gaze` | Eye contact becomes clear; chest stream and eye-born hearts activate | Mid scroll |
| `approach` | Characters move toward each other; energy paths intensify | Continued scroll |
| `embrace` | Couple reaches an embrace; motion settles | Later scroll |
| `dance` | Embrace transitions into a seamless looping dance | Once dance threshold is reached, independent infinite loop begins |
| `studio` | Create Yours interface enters | After story stage |
| `community` | Public gallery appears after the editor | Final section |

Treat this table as intent, not rigid implementation. Qwen may improve the sequence if the result is more coherent.

### 5.2 Motion quality

- Prefer smooth, continuous curves and carefully chosen easing.
- Avoid abrupt scale jumps, excessive blur, chaotic particles, and constant movement everywhere.
- Use different speeds for foreground, background, particles, and characters to create depth.
- Use a small number of strong animation ideas rather than dozens of effects.
- Avoid layout shifts during animation.
- Ensure the page can still be navigated normally; do not trap scroll or create an unusable scroll-jacking experience.

### 5.3 Animation lifecycle

- Every GSAP timeline / ScrollTrigger / requestAnimationFrame / observer must be cleaned up correctly.
- Prevent duplicate animation loops when React components re-render or remount.
- Use GSAP context / scoped selectors where appropriate.
- Keep the dance loop independent only while the dance state is active.
- On reverse scroll / unmount, cleanly return to the correct state.
- Pause or reduce expensive offscreen animations when appropriate.

### 5.4 Accessibility and input

- Respect `prefers-reduced-motion`. Provide a still or substantially reduced-motion version of the story.
- Maintain keyboard access for buttons, sliders, color controls, and editor inputs.
- Provide visible focus indicators that fit the visual system.
- Use semantic buttons and labels; do not use clickable `div` elements when a button is appropriate.
- Ensure text contrast remains readable against black and glow effects.

---

## 6. Technical architecture

### 6.1 Preferred baseline

Use a modern React + TypeScript stack compatible with Vercel. Preferred direction:

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui-compatible structure
- GSAP + ScrollTrigger for narrative scroll choreography
- Canvas / SVG / Three.js selectively for the ASCII flowers and cosmic effects
- Supabase for optional persistent community storage
- Vercel for deployment

This is a preferred direction, not a requirement to install every library. Choose the smallest reliable set that achieves the experience. Do not add a heavy dependency just because it is fashionable.

### 6.2 Existing project inspection

Before changing files:
1. Inspect the current repository and its package manager.
2. Identify framework, Tailwind version, TypeScript status, aliases, app structure, and existing conventions.
3. Preserve useful existing configuration and components.
4. Do not replace or reset a working project without a strong reason.
5. If starting from an empty folder, create a clean Next.js App Router + TypeScript + Tailwind project and make it shadcn-compatible.

Preferred component path: `src/components/ui/` (or `components/ui/` if that is the established project convention). Ensure the `@/` alias resolves correctly. Do not create duplicate component directories.

### 6.3 Suggested structure

Adapt this structure to the actual codebase; do not create empty files just to match a diagram.

```text
src/
  app/
    layout.tsx
    page.tsx
    globals.css
    not-found.tsx
  components/
    ui/
      glass-surface.tsx
      glass-button.tsx
      color-picker.tsx
      layered-text.tsx        # only if used
    story/
      story-experience.tsx
      flower-scene.tsx
      couple-scene.tsx
      cosmic-connection.tsx
      dance-scene.tsx
      scroll-story.tsx
    creator/
      create-yours.tsx
      flower-controls.tsx
      beam-controls.tsx
      dance-controls.tsx
      live-preview.tsx
    community/
      community-gallery.tsx
      creation-card.tsx
  hooks/
    use-reduced-motion.ts
    use-story-progress.ts
  lib/
    animation/
      story-timeline.ts
      dance-loop.ts
    config/
      story-defaults.ts
      design-tokens.ts
    community/
      repository.ts
      supabase.ts
      share-config.ts
    utils.ts
  types/
    creation.ts
```

### 6.4 Data model for a creation

Use a typed, versioned configuration object so the editor, preview, share URL, and community records all use the same source of truth.

Illustrative shape (the final schema may improve this):

```ts
export type CreationConfig = {
  version: 1;
  flowers: Array<{
    type: string;
    color: string;
    secondaryColor?: string;
  }>;
  beam: {
    primaryColor: string;
    secondaryColor: string;
    animation: string;
    effect: string;
  };
  dance: string;
};
```

Requirements:
- Validate the configuration at runtime before applying it.
- Provide a safe default if a shared URL contains invalid or unknown settings.
- Keep option IDs stable; do not use visible display names as internal identifiers.
- Version the configuration so future schema changes do not break old links.
- Avoid accepting arbitrary CSS, JavaScript, HTML, or user-supplied animation code.

### 6.5 Community / Supabase

Prepare a clean repository / adapter boundary so the UI is not coupled to Supabase internals.

- Environment variables should be documented in `.env.example`.
- Use only public/anon credentials in the browser.
- Never expose a Supabase service-role key in client code.
- Use Row Level Security and restrict public reads to approved records.
- Validate incoming configuration and text fields.
- Since there is no login, use pending moderation or another abuse-aware workflow for public submissions.
- If Supabase is not configured, provide a truthful local/demo mode. LocalStorage can preserve drafts; a compact, versioned URL can share a configuration without server persistence.
- Do not display fake community counts, fake likes, or pretend a publish operation succeeded.

Suggested table fields (adjust as needed):
- `id` (uuid)
- `created_at`
- `status` (`pending` / `approved` / `rejected`)
- `title` (optional, length-limited)
- `creator_label` (optional, safe default such as `Anonymous`)
- `config` (validated JSON)
- `slug` (optional public identifier)

### 6.6 Performance

- Keep the first visual meaningful and quick to render; do not block it on a remote API.
- Avoid loading large stock imagery; the flower artwork should be generated locally from code.
- Limit particles on mobile and lower-end devices.
- Use device pixel ratio caps for high-resolution canvases.
- Use `IntersectionObserver` or equivalent to pause hidden / offscreen work where appropriate.
- Avoid expensive full-screen SVG turbulence filters unless tested and justified.
- Use CSS transforms and opacity for animation where possible.
- Prevent layout thrashing and repeated forced reflows.
- Ensure the experience remains smooth when the editor is open.

---

## 7. Functional acceptance checklist

The implementation is not complete merely because the page looks attractive in a static screenshot. Verify these behaviors:

### Story
- [ ] The page opens on a truly near-black canvas.
- [ ] Both flowers are recognizably different and genuinely made from ASCII / glyphs.
- [ ] Flowers have an intentional diagonal composition and slow independent rotation.
- [ ] Scroll reveals the couple progressively.
- [ ] The female character is shorter and short-haired; the male character has a broader build.
- [ ] Their eye contact is visually clear.
- [ ] A repeating heart stream originates around the male character's chest.
- [ ] Asymmetric hearts emerge slowly from the eye / gaze region.
- [ ] Cosmic beam colors, particles, and glow feel elegant and alive.
- [ ] Scroll gradually leads to an embrace.
- [ ] The dance begins at the right point and loops seamlessly without continued scrolling.
- [ ] Reverse scrolling and unmounting do not leave broken or duplicated animation instances.

### Create Yours
- [ ] Create Yours is visible after the story.
- [ ] Visitors can select flower types and colors.
- [ ] Visitors can select beam colors, animation preset, and visual effect preset.
- [ ] Visitors can select a dance preset.
- [ ] Preview updates immediately.
- [ ] HEX entry is validated and works.
- [ ] Reset / randomize work if included.
- [ ] Share URL restores the selected configuration.
- [ ] No login is required.

### Community
- [ ] Community is positioned after Create Yours.
- [ ] Existing creations can be previewed and remixed.
- [ ] Backend status is truthful; demo mode is clearly handled when Supabase is not configured.
- [ ] Public submission does not expose secrets and has basic abuse safeguards.

### Quality
- [ ] Responsive desktop, tablet, and mobile layouts.
- [ ] Reduced-motion mode works.
- [ ] Keyboard focus and accessible labels are present.
- [ ] No obvious console errors or failed assets.
- [ ] No broken external image URLs or copied demo social links.
- [ ] `npm run build` (or the project's equivalent) completes successfully.
- [ ] Vercel deployment settings and required environment variables are documented.

---

## 8. Content and personalization

Keep personal content easy to change without editing animation logic. Put couple-specific labels, short lines of copy, and default visual choices into a central configuration file.

Do not invent names, dates, anniversaries, or personal details. Use editable placeholders or restrained generic copy until those values are supplied.

Suggested copy direction (editable, not mandatory):
- Opening: `two souls, one little universe`
- Story transition: `some connections need no words`
- Create section: `Create Yours`
- Community: `Made by others, remade by you`

Keep copy minimal. Avoid long paragraphs, generic romantic clichés, or forced rhymes.

---

## 9. Implementation approach and deliverables

The user wants the primary application built directly, not a throwaway single-HTML mockup followed by a complete rewrite. Build the actual React application in the current repository.

Recommended sequence:
1. Inspect the repository and determine the right setup.
2. Create a concise internal implementation plan and identify dependencies.
3. Establish the design tokens and scene/component boundaries.
4. Build the core story and its motion system.
5. Build Create Yours using the same creation configuration as the live preview.
6. Build the Community interface and a truthful backend/demo adapter.
7. Integrate the useful 21st.dev component references.
8. Test responsive behavior, animation lifecycle, reduced motion, invalid share configs, and build.
9. Provide a concise summary of changed files, run instructions, environment variables, and any remaining backend setup.

### Final delivery expectations

- A working, runnable application in the repository.
- Clean, maintainable TypeScript and reusable components.
- No dead demo code or irrelevant external links.
- `.env.example` if backend configuration is supported.
- A short README with local run and Vercel deployment steps.
- A clear list of anything that cannot be fully activated without user credentials (for example, Supabase project URL and anon key).

---

## 10. Creative freedom

The specification defines the emotional story, core interactions, visual constraints, and product behavior. It does **not** prescribe every spacing value, exact shade, animation curve, component shape, or implementation detail.

Qwen is encouraged to make strong design decisions, improve the composition, refine the palette, choose the best rendering strategy, and simplify anything that would hurt performance or coherence. The result should be more polished than a literal implementation of the notes.

However, creative freedom must not remove these defining elements: the near-black high-contrast canvas, genuinely ASCII-rendered pomegranate blossom and burgundy rose, the shorter short-haired woman and broader man, their locked gaze, chest-originating heart flow, asymmetric eye-born hearts, cosmic beam, scroll-led embrace, endless dance, and no-login Create Yours + Community experience.
