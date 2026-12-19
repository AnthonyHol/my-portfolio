# Projects page: design

Date: 2026-12-19
Status: design approved by the owner (layout); screens and copy are drafts
Mockup: https://claude.ai/artifact/1dGDzVLogShD3AZfbSEqEB (artboard "A: carousel")

## Intent

Add a "Projects" section to the portfolio that shows My Life, the owner's own mobile app
(food and nutrition tracker), through real screenshots. It shows that the owner ships
finished products, not only backend services. English first; Serbian is a separate step.

## Goals

- New page `/en/projects/` and a nav item "Projects" between Experience and About.
- One project block (My Life): year and platform on the left; name, description and stack chips
  on the right (same two-column pattern as the Experience page).
- A horizontal carousel of five screen cards, visually identical to the existing site
  (tokens from `tokens.css`, Roboto, pastel cards with radius 16, phone bleeding off the card bottom).
- Real screenshots, English UI and English demo data (products, dishes, etc.).
- Copy lives in `src/content/pages/en/projects.json`, UI strings in `src/i18n`, like the other pages.

## Non-goals

- Serbian version (next step, after the English page is approved).
- Card for the project on the home page "Selected work" (not decided; left out for now).
- Links to the repository or APK; any claim not visible in the app.

## Languages

- The page exists in English and Serbian (`/en/projects/`, `/sr/projects/`). Both navs have five items
  (Home, Experience, Projects, About, Contact), and the language switcher links each language to its own
  projects page; both pages carry an `hreflang` pair.
- The Serbian page is a translation of the English copy. The screenshots stay English (the app UI is English),
  and the Serbian caption says so.
- History: until this step the Serbian pages had no Projects item and the English switcher sent "SR" to the
  Serbian home page; that interim rule is superseded.

## Carousel behavior

- Native horizontal scroll with scroll-snap; first card aligned with the 1080px text column,
  the strip runs to the viewport edge so the next card peeks out.
- Round 48px prev/next buttons overlay the strip at its left/right edges, vertically centered.
  Prev is hidden on the first card, next on the last. Hidden on touch devices (`hover: none`).
- Cards numbered "01 / 05". No dots.
- Scroll is instant when `prefers-reduced-motion: reduce`. Strip is focusable and keyboard scrollable.
- A few lines of inline script; the site stays static.

## Screens (draft, owner may change)

1. Daily diary
2. Product catalog
3. Label recognition (nutrition values from a package photo)
4. Menu and recipes (see open item)
5. Dishware and tare

Caption under the carousel: "Screenshots are taken from the real app running with demo data."
Stack chips (draft): Expo, React Native, TypeScript, NativeWind, Zustand.

## How screenshots are made

- Never change the My Life repository. Work on a throwaway copy outside both repos.
- In the copy: translate UI strings of the five screens to English; run the backend locally
  (docker compose) with an English demo seed, so no real user data appears.
- Render the app with Expo web in a phone-sized viewport and capture with Playwright.
  Fallback if a screen does not work on web: ask the owner (no Android emulator is installed).
- Output: `public/images/projects/my-life/*.webp`, fixed size, with alt text in the content file.

## Approaches considered

1. Real screenshots from a translated copy of the app (chosen by the owner).
2. HTML replicas of the screens: rejected, they would not be the real app.
3. Edited Russian screenshots: rejected, looks fake and is hard to keep consistent.

Carousel layouts considered: tabs with one big phone, alternating rows, three-by-two card grid.
The single-strip carousel was chosen; the owner disliked the grey band and the duplicated
dots-plus-arrows controls.

## Open items

- The Menu tab is hidden in the app (`MENU_ENABLED = false` in `apps/mobile/lib/features.ts`).
  Either enable it only in the throwaway copy, or replace card 4 with another screen.
- Final copy and stack chips.
- Serbian translation of all of the above.

## Tests

Follow the existing pattern in `tests/`: page exists for `en`, nav item present and current,
cards count and content come from the content file, images have alt text, build and link tests pass.
Expected values come from this document, not from the implementation.
