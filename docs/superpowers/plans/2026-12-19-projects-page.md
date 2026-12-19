# Projects page (EN) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** English "Projects" page with a My Life screenshot carousel, real screenshots in English.

**Architecture:** Astro page `src/pages/[lang]/projects.astro` reading `src/content/pages/en/projects.json`; a `ScreenCarousel.astro` component (scroll-snap strip + a small inline script for the arrow buttons). Screenshots are produced outside the repo from a throwaway copy of My Life and copied into `public/images/projects/my-life/`.

**Tech Stack:** Astro, vitest, Playwright (global), Expo web, FastAPI backend in Docker (throwaway copy).

**Spec:** `docs/superpowers/specs/2026-12-19-projects-page-design.md`

## Global Constraints

- Never modify `/home/anthonyhol/dev/projects/my-life-app`; work in a copy under `~/dev/scratch/my-life-shots` (outside both repos).
- No real user data in screenshots: English demo seed only.
- Tokens from `src/styles/tokens.css`; carousel arrows 48px, hidden on first/last card and under `(hover: none)`; no dots; cards numbered "01 / 05".
- English only in this plan; `sr` is a later step (the `[lang]` route must not break the build for `sr`: add `sr/projects.json` only in the Serbian step, and generate the page for `en` only until then).
- Do not commit unless asked.

## Review Focus

- Prefers-reduced-motion: scrolling is instant.
- Keyboard: the strip is focusable and scrolls with arrow keys.
- Narrow screens: cards stay 360px wide, strip scrolls; nav does not overflow.
- Missing image file fails the build, not silently.
- Nav item "Projects" is marked current only on the projects page.

---

### Task 1: Throwaway English copy of My Life with demo data

**Files:** `~/dev/scratch/my-life-shots/` (copy of my-life-app, excluding node_modules and .git)

- [ ] Copy the repo; set `MENU_ENABLED = true` in the copy.
- [ ] Bring up the backend with docker compose (local ports), apply migrations, load an English demo seed (about 40 products, a few days of diary, two recipes, dishware with tare).
- [ ] Translate the UI strings of the five screens to English in the copy.
- [ ] Run Expo web against the local API; log in with a demo user. Verify each of the five screens renders and contains no Cyrillic (`grep` the DOM text in Playwright).

### Task 2: Capture screenshots

**Files:** scratchpad `shots.cjs`; output `public/images/projects/my-life/{diary,catalog,recognition,menu,dishware}.webp`

- [ ] Playwright script: viewport 390x844, device scale 2, one screenshot per screen, crop to the phone viewport.
- [ ] Look at every image (Read) for Cyrillic, empty states, dev banners; fix and recapture.
- [ ] Convert to webp (width 464 px for 232 px display at 2x).

### Task 3: Content and tests (tests first, expected values from the spec)

**Files:** Create `src/content/pages/en/projects.json`, `tests/projects.test.ts`; modify `src/content.config.ts`, `src/i18n/ui.ts`, `src/i18n/en.ts`, `src/i18n/sr.ts`

**Interfaces:** `projects.json`: `{ title, description, intro, project: { year, platform, name, text, stack: string[], screens: [{ id, title, text, color, image, alt }], caption } }`; ui key `nav.projects`.

- [ ] Tests in `tests/projects.test.ts`: `/en/projects/` exists; h1 "My projects"; exactly 5 cards numbered "01 / 05".."05 / 05"; every `img` has non-empty alt; caption text present; prev/next buttons exist with aria-labels "Previous screen"/"Next screen"; nav has "Projects" between Experience and About, `aria-current="page"` only on that page.
- [ ] Run `npm test`: expect failures.
- [ ] Implement collection schema, ui strings (sr gets a Serbian label for nav only).

### Task 4: Page, carousel component, nav

**Files:** Create `src/pages/[lang]/projects.astro`, `src/components/ScreenCarousel.astro`; modify `src/components/Header.astro`

- [ ] Layout and styles exactly as in the mockup artboard "A: carousel".
- [ ] Inline script: prev/next scroll by one card width, update arrow visibility on scroll, instant scroll under reduced motion.
- [ ] `npm test` and `npm run check`: pass. Open in Playwright at 1280 and 390 widths, screenshot, review.
