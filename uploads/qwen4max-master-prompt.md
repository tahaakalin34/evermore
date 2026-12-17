# Qwen4-Max Master Build Prompt — EVERMORE

You are the lead creative developer, interaction designer, and senior frontend engineer for **EVERMORE**, a premium scroll-driven romantic art experience that also includes a no-login creation studio and public community gallery.

I am attaching three visual reference images to this conversation:

1. `01-color-picker-reference.webp` — functional color-picker reference (2D color field, hue slider, swatch, HEX field).
2. `02-minimal-404-reference.webp` — minimal black 404 / empty-state composition.
3. `03-glowing-cta-reference.webp` — dark pill-shaped CTA with a restrained inner glow.

I am also attaching these two Markdown references:

- `evermore-project-brief.md` — the complete product / UX / technical specification. **Read it as the product source of truth before implementing.**
- `21st-dev-component-references.md` — adapted source references for the Liquid Glass and LayeredText components I supplied. Read this and integrate only the useful parts.

## Your mission

Build the actual application in the current codebase. Do not stop at a plan, wireframe, static mockup, or single HTML prototype. I want the main React application implemented directly, with a thoughtful, maintainable structure and a polished result.

You have substantial creative freedom. Do not mechanically follow every example if you can produce a stronger and more coherent design. Make deliberate visual and technical decisions. The project should look authored by a strong digital-art / interaction-design studio, not like a generic AI landing page.

## Non-negotiable product identity

- The page background is **contrast-heavy near-black** (`#050505` / `#070609` direction). It must remain dark. You may refine the exact shade and surface colors.
- Use vivid, luminous accents chosen to work beautifully against black. Think pomegranate crimson, burgundy, rose, magenta, violet, and carefully controlled pale highlights. You are free to change exact colors and build a better palette. Do not force muted pastel pink and green from the old sample palette.
- The opening artwork contains two **genuinely ASCII / glyph-rendered** flowers: a pomegranate blossom (`nar çiçeği`) and a deep burgundy rose. They should be beautiful, detailed, recognizable, slightly diagonal in composition, and slowly rotate around their own axes. Do not replace them with emoji, stock photos, generic icons, or text labels.
- As the visitor scrolls, reveal an original couple: a shorter short-haired woman and a broader-built man. Their eyes must clearly lock onto one another.
- A repeating stream of luminous energy originates around the man's chest / heart area.
- Slow, stylized asymmetric hearts emerge from the eye / gaze area. The heart shape should feel hand-drawn and distinctive: one side sharper / smaller, the other rounder / larger.
- Use cosmic / galaxy / nebula light language for the connecting beam: beautiful gradients, a luminous core, particles and elegant glow. Avoid weapon-laser or gaming-RGB aesthetics.
- Scroll gradually leads them toward an embrace. From there they transition into a seamless, independent infinite dance loop. The dance must continue without the visitor scrolling.
- After the story, add **Create Yours**, then **Community**. There is no login / account creation screen.
- Users can choose flower species and colors, beam colors, beam animation, beam effect, and dance preset from options that you implement. The live preview must update immediately. Creations must be shareable; Community should support previewing and remixing.

## Use the attached references intelligently

- **Color picker image:** Use its interaction model for the editor (2D color field, hue slider, swatch, precise HEX input), but redesign it for dark mode and the vivid EVERMORE palette. Do not copy the reference's light-gray panel or default blue.
- **404 image:** Use only as inspiration for a minimal dark not-found / empty state. It is not a homepage design.
- **CTA image:** Use the premium pill silhouette, restrained inner glow, thin outline, and crisp text for a main CTA where appropriate. Recolor the glow to fit crimson / rose / violet. Do not copy the brown-orange tint literally.

## 21st.dev component references supplied by me

I supplied two component ideas / code snippets:

1. A **Liquid Glass** React component family (`GlassEffect`, `GlassDock`, `GlassButton`, `GlassFilter`).
2. A GSAP-powered **LayeredText** component that animates paired top/bottom text layers on hover.

Integrate the useful parts, but make them belong to this project:

- Create clean, reusable glass surface / glass button components in the appropriate UI component folder.
- Use glass sparingly on selected CTAs or editor surfaces. Do not put a giant light glass panel over the story.
- The supplied `GlassDock` demo icons and external social links are irrelevant. Do not reproduce its Claude / Finder / ChatGPT / Maps / Safari / Steam dock, X profile link, or unrelated moving CDN background.
- Do not reuse unrelated demo image URLs. Do not depend on random external assets.
- The SVG turbulence / distortion filter is optional. It can be expensive or browser-dependent; test it before using it. A refined CSS glass implementation is completely acceptable.
- LayeredText is optional. Use it only for a heading / transition if it genuinely improves the composition. Do not force its 3D skew effect into every section.
- If you use the supplied snippets, correct any TypeScript, accessibility, animation cleanup, and React lifecycle issues rather than copying bugs literally.

Use `21st-dev-component-references.md` for the actual relevant component reference code. It intentionally removes the irrelevant social dock and demo assets, and offers corrected starting implementations. Do not block the task waiting for any additional source.

## First inspect the repository

Before editing, inspect the current project and report internally (not as a long user-facing explanation):
- framework and build tool;
- package manager;
- TypeScript and Tailwind status;
- existing shadcn conventions and `@/` alias;
- existing components and styles worth preserving.

Preserve an existing working setup. Do not reset or replace the codebase unnecessarily. If the repository is empty, set up a modern Next.js App Router + TypeScript + Tailwind project compatible with shadcn/ui. Prefer `src/components/ui/` (or preserve the existing convention if different) and make sure the component alias resolves correctly.

## Technical direction

Use a pragmatic, performance-conscious stack. Preferred tools are Next.js, React, TypeScript, Tailwind, GSAP + ScrollTrigger, and selective Canvas / SVG / Three.js. Use only what is genuinely needed. Do not add libraries just to make the stack look impressive.

Use one typed, versioned `CreationConfig` as the source of truth for:
- flower type(s) and color(s);
- beam primary / secondary colors;
- beam animation preset;
- beam effect preset;
- dance preset.

The same config must drive the editor, live preview, saved draft, share URL, and community record. Validate it at runtime. Never allow arbitrary user-supplied JavaScript, CSS, HTML, or animation code.

For Community, create a clean repository / adapter boundary. Supabase may be used for persistence, but do not expose service-role credentials. Document the required public environment variables and use safe RLS policies. Since there is no login, prefer pending moderation for new public submissions and show only approved posts in the public gallery. If credentials are absent, the app must still run in a truthful demo/local mode: local drafts and a versioned share URL should work, and the UI must not pretend a server publish succeeded.

## Visual bar

I care about quality and coherence more than the number of effects. The opening flowers should be the visual hook. Keep the main background almost black. Use negative space. Let the ASCII glyphs create their own light and depth. Give the couple clear silhouettes and a legible gaze. The cosmic beam should feel ethereal, not aggressive. Make the transitions cinematic but not over-the-top.

Avoid:
- generic SaaS dashboard layouts;
- generic cyberpunk HUDs;
- random stock photos or unrelated generated imagery;
- excessive neon, bloom, blur, or particle noise;
- huge blocks of text;
- unrelated navbar / social icon docks;
- placeholder controls that do not work;
- fake likes, fake community counts, or fake backend success;
- animations that are impressive in one screenshot but stutter or break on mobile.

## Motion and responsive behavior

Use a scroll-driven story stage with a thoughtful sequence: flowers → couple reveal → locked gaze / chest stream / eye hearts → approach → embrace → looping dance. You can use a pinned scene if it improves the experience, but do not make scroll-jacking frustrating.

When the dance state is reached, start a seamless autonomous loop. On reverse scrolling or unmount, clean up and restore the correct state. Avoid duplicate GSAP timelines, ScrollTriggers, requestAnimationFrame loops, or event listeners. Respect `prefers-reduced-motion`, reduce particles on mobile, and keep all editor controls accessible by keyboard.

## Build requirements

- Implement the actual experience, not just a static concept.
- Keep components modular and responsibilities clear.
- Keep personal text / couple-specific defaults in one easy-to-edit config file; do not invent names or dates.
- Create a responsive experience for desktop and mobile.
- Include not-found / empty states consistent with the black visual system.
- Ensure no broken external assets or irrelevant demo URLs remain.
- Provide `.env.example` if Supabase is included.
- Provide a short README with local development and Vercel deployment steps.
- Run the available lint / typecheck / build commands and fix issues you can resolve.

## Working style

1. Make the important creative decisions yourself; do not ask me to approve every color, spacing, component, or library.
2. If a detail is not specified, choose the option that best supports the emotional story, visual coherence, performance, and usability.
3. Do not get stuck in analysis. Inspect, plan briefly, implement, test, and refine.
4. If a backend secret or external account is missing, finish the app in a working local/demo mode and clearly document the exact remaining setup. Never fabricate credentials or claim a feature is live when it is not.
5. Prioritize a complete, cohesive first version over adding many half-working features.

## Definition of done

The result should open on an unmistakably black, atmospheric canvas with beautiful ASCII pomegranate blossom + burgundy rose artwork. Scrolling should tell the couple's story and end in an infinite dance. Below it, Create Yours should allow meaningful customization with a live preview, and Community should let people explore and remix public creations without a login wall. It must be responsive, performant, accessible, maintainable, and ready for Vercel once any required backend environment variables are supplied.

**Now inspect the repository and build EVERMORE.**
