# Portfolio Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the bilingual (EN/SR) static portfolio from the Claude design canvas and deploy it to GitHub Pages.

**Architecture:** Astro static site. One `Base` layout, small components, page copy in a content collection per language, UI strings in one dictionary per language. Pages are generated for `/en/...` and `/sr/...` from a single set of templates. A GitHub Actions workflow builds and publishes `dist/` on push to `main`.

**Tech Stack:** Astro (latest stable), TypeScript (strict), plain CSS with variables, Vitest, GitHub Actions + GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-15-portfolio-site-design.md`

**Design source:** artifact `ff2f0b02-247c-4c24-ad20-5d496507bf78` (https://claude.ai/artifact/YWec7tzXkGpjr3mGWfHP3m), files `project/Main.dc.html`, `Experience.dc.html`, `Case.dc.html`, `About.dc.html`. Read with `read_file` (slug + path). Treat as visual/copy source only. The `{{ }}` holes, `<sc-if>`, `<x-dc>` and `onClick` are canvas syntax and must not be copied.

## Global Constraints

- No Tailwind, no UI framework islands, no client JS except the language dropdown (progressive: works as plain links without JS).
- Fonts: Roboto 400/500/700. Accent `#2F3DF2`, ink `#12141A`, muted `#565B68`, border `#E3E5EC`. Layout max width 1080px, side padding 32px.
- Card background colors (from canvas): `#FDE4DC`, `#E6DEF3`, `#E1E7FF`, `#FBF3C4`, `#D6F2E8`, `#DAEAFB`.
- Routes: `/en/...` and `/sr/...`; `/` redirects to `/en/`.
- `site` and `base` come from `astro.config.mjs` and may be overridden by env `SITE_URL` and `BASE_PATH`. Default `base` is `/my-portfolio`. No hardcoded absolute paths in templates.
- CV files: `public/cv/anton-kholkin-cv-en.pdf`, `public/cv/anton-kholkin-cv-sr.pdf`. Stable names. A CV link is not rendered when its file does not exist.
- Contact block uses placeholder values until the owner supplies links (planned after the front end is done).
- No emoji. Icons are inline stroke SVG. Respect `prefers-reduced-motion`.
- Repository is public: no secrets, no private data in commits.

## Review Focus

1. A key present in `en` but missing in `sr` (UI dictionary or page content): the build must fail, not render blank text.
2. Site served under a sub-path (`BASE_PATH=/my-portfolio`) and at root: every internal `href`/`src` in `dist` must resolve to a file.
3. Language switcher on a nested page (case study) must land on the same page in the other language, not on that language's home.
4. CV file absent: no dead download link in the page.
5. Unknown URL: a 404 page exists, is styled, and links home.

---

### Task 1: Scaffold, config, base layout, design tokens

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `src/layouts/Base.astro`, `src/styles/tokens.css`, `src/styles/global.css`, `src/pages/index.astro`, `src/pages/404.astro`, `vitest.config.ts`, `tests/build.test.ts`
- Modify: `.gitignore` (add `node_modules`, `dist`, `.astro`)

**Interfaces:**
- Produces: `Base.astro` props `{ title: string; description: string; lang: 'en' | 'sr'; path: string }` (path = page path without language prefix and base, e.g. `/experience/`); slot for page body. Env helper `src/lib/url.ts`: `withBase(p: string): string` prefixes `import.meta.env.BASE_URL` without double slashes.
- npm scripts: `build` = `astro build`, `test` = `astro build && vitest run`, `check` = `astro check`.

- [ ] **Step 1: Scaffold Astro (minimal template, TypeScript strict) in the repo root, keeping existing `README.md`, `docs/`, `.git`.** Use the official `npm create astro@latest` with the minimal template, non-interactive; add `vitest`.
- [ ] **Step 2: Write failing test `tests/build.test.ts`.** `it('redirects / to /en/')`: `dist/index.html` contains `/en/`. `it('has a 404 page')`: `dist/404.html` exists.
- [ ] **Step 3: Run `npm test`.** Expected: FAIL (redirect page and 404 not implemented).
- [ ] **Step 4: Implement config and pages.** `astro.config.mjs`: `site: process.env.SITE_URL ?? 'https://anthonyhol.github.io'`, `base: process.env.BASE_PATH ?? '/my-portfolio'`, `trailingSlash: 'always'`, `i18n: { locales: ['en','sr'], defaultLocale: 'en' }`. `src/pages/index.astro` redirects to `withBase('/en/')` (meta refresh + link, static). `404.astro` uses Base layout. `tokens.css` holds the colors above as CSS variables; `global.css` sets Roboto, base text 18px/1.6, `a:focus-visible` 3px accent outline, reduced-motion rule.
- [ ] **Step 5: Run `npm test`.** Expected: PASS.
- [ ] **Step 6: Commit** `scaffold Astro site with base layout and tokens`.

### Task 2: i18n core and language switcher

**Files:**
- Create: `src/i18n/ui.ts`, `src/i18n/en.ts`, `src/i18n/sr.ts`, `src/lib/i18n.ts`, `src/components/LangSwitcher.astro`, `tests/i18n.test.ts`
- Modify: `src/layouts/Base.astro` (set `<html lang>`, `<link rel="alternate" hreflang>`)

**Interfaces:**
- Produces: `type Lang = 'en' | 'sr'`; `export const langs: Lang[]`; `ui(lang: Lang): UiStrings` (keys: `nav.home`, `nav.experience`, `nav.about`, `nav.contact`, `lang.label`, `cv.download`, `card.readCase`, `card.seeExperience`, `home.workTitle`, `home.stackTitle`, `notFound.title`, `notFound.home`); `switchLang(path: string, to: Lang): string` returns the same page path under the other language, with base.
- `en.ts` exports `const en: UiStrings`; `sr.ts` is typed `UiStrings` so a missing key fails `astro check`.

- [ ] **Step 1: Write failing tests.** `tests/i18n.test.ts`: (a) `Object.keys(flatten(en))` equals `Object.keys(flatten(sr))`, (b) `switchLang('/experience/','sr')` ends with `/sr/experience/`, (c) `switchLang('/case/unified-report-builder/','en')` ends with `/en/case/unified-report-builder/`.
- [ ] **Step 2: Run `npx vitest run tests/i18n.test.ts`.** Expected: FAIL.
- [ ] **Step 3: Implement dictionaries and helpers.** Serbian strings in Latin script (canvas switcher says "Srpski"). Mark translations as draft in a comment for owner review.
- [ ] **Step 4: Implement `LangSwitcher.astro`** per canvas (button "EN"/"SR" with chevron, menu with `EN English` / `SR Srpski`, current language highlighted `#F2F3F7`). Menu items are real `<a href>` from `switchLang`; a `<details>`-based disclosure so it works without JS, `aria-label` from `ui().lang.label`.
- [ ] **Step 5: Run `npx vitest run tests/i18n.test.ts` and `npm run check`.** Expected: PASS, 0 errors.
- [ ] **Step 6: Commit** `add i18n dictionaries and language switcher`.

### Task 3: Header, footer, contact block, CV link

**Files:**
- Create: `src/components/Header.astro`, `src/components/Footer.astro`, `src/components/Contact.astro`, `src/components/CvLink.astro`, `src/content/pages/` entries for contact (see Task 4 schema), `public/cv/.gitkeep`, `tests/layout.test.ts`
- Modify: `src/layouts/Base.astro` (render Header, Footer)

**Interfaces:**
- Consumes: `ui`, `switchLang`, `withBase`, `Lang`.
- Produces: `Header` props `{ lang: Lang; path: string }` with the active nav item underlined (2px accent) per canvas. `Contact` renders `<section id="contact">` with placeholder links (`mailto:you@example.com`, LinkedIn, GitHub), marked `TODO-CONTACT` in source. `CvLink` props `{ lang: Lang }`; renders only if `public/cv/anton-kholkin-cv-${lang}.pdf` exists at build time (`fs.existsSync`).

- [ ] **Step 1: Write failing tests `tests/layout.test.ts`.** Header of `dist/en/index.html` contains four nav links and a `hreflang`-correct switcher link to `/sr/`; `#contact` exists on every page; with no PDF present, no `cv/` href appears in any HTML (Review Focus 4).
- [ ] **Step 2: Run `npm test`.** Expected: FAIL.
- [ ] **Step 3: Implement components** per the Home header in `Main.dc.html` (logo `cv.` weight 700/22px, nav 17px/500, wrap on narrow widths). `Contact` is on all pages via the layout.
- [ ] **Step 4: Run `npm test`.** Expected: PASS.
- [ ] **Step 5: Commit** `add header, footer, contact block and CV link`.

### Task 4: Content collection and Home page

**Files:**
- Create: `src/content.config.ts`, `src/content/pages/en/home.json`, `src/content/pages/sr/home.json`, `src/components/ProjectCard.astro`, `src/components/illustrations/{ReportBuilder,Clickhouse,DataExchange,LlmClassification,Cicd,AccidentDetection}.astro`, `src/pages/[lang]/index.astro`, `public/images/portrait.png`, `tests/home.test.ts`
- Modify: `src/pages/index.astro` (unchanged behavior)

**Interfaces:**
- Produces: collection `pages` with Zod schema; `home` entry shape `{ hero: { title, intro, location, portraitAlt }, work: ProjectCardData[], stack: { title, groups: { name, items: string[] }[] } }`; `ProjectCardData = { id, title, text, href: string, linkLabel: string, metric: { value, label }, color: string, illustration: 'report-builder' | 'clickhouse' | 'data-exchange' | 'llm-classification' | 'cicd' | 'accident-detection' }`. `ProjectCard` props = `ProjectCardData` (illustration chosen via a map in the component). `getStaticPaths` in `[lang]/index.astro` returns both langs. All page routes under `src/pages/[lang]/` use `export function getStaticPaths()` with `langs`.
- `href` values are page keys (e.g. `case/unified-report-builder`, `experience`), resolved with `withBase('/'+lang+'/…/')`.

- [ ] **Step 1: Write failing test `tests/home.test.ts`.** `dist/en/index.html` has exactly six `class="pcard"` anchors; contains the six metrics `15 min → 1–3 s`, `50 s → 5–7 s`, `100+ APIs`, `85% accuracy`, `30 min → 1 min`, `~20x faster`; first card links to `/en/case/unified-report-builder/`, others to `/en/experience/`; `dist/sr/index.html` has six cards too; one `<h1>`.
- [ ] **Step 2: Run `npm test`.** Expected: FAIL.
- [ ] **Step 3: Define schema in `content.config.ts`** (glob loader over `src/content/pages/**/*.json`; entry id `en/home`). Missing `sr` fields fail the build via the schema.
- [ ] **Step 4: Port copy from `Main.dc.html`** into `en/home.json` (hero: "Python backend developer who makes slow systems fast." etc., six cards, "What I work with" groups from the rest of the file, lines 104-181). Produce draft `sr/home.json` translations.
- [ ] **Step 5: Implement `ProjectCard`.** 540px card, 16px radius, title 32px/700, pill metric at bottom (`#12141A` on white text, 999px radius), hover: title turns accent and arrow shifts 4px (disabled under reduced motion), `:focus-visible` outline 3px accent offset 6px. Illustrations: move the inline SVG of each card from the canvas into its own `.astro` component, `aria-hidden="true"`.
- [ ] **Step 6: Implement `[lang]/index.astro`** (hero with portrait 280x340, `object-position: 50% 25%`, "Selected work" 2-column flex-wrap grid min card width 440px, "What I work with"). Portrait: download the canvas image (`/_blob/52614e28f18a00441d882afd006ecabe`, via `read_asset`) to `public/images/portrait.png`; if unavailable, ask the owner for the file. Use `<Image>` from `astro:assets` is not needed; plain `<img>` with width/height.
- [ ] **Step 7: Run `npm test` and `npm run check`.** Expected: PASS.
- [ ] **Step 8: Commit** `add Home page with project cards`.

### Task 5: Experience page

**Files:**
- Create: `src/content/pages/{en,sr}/experience.json`, `src/pages/[lang]/experience.astro`, any section components the canvas needs under `src/components/experience/`, `tests/experience.test.ts`

**Interfaces:**
- Consumes: collection `pages` (extend schema with `experience` shape derived from `Experience.dc.html`: roles/projects with title, period, bullets, tech tags, metric), `Base`, `CvLink`.
- Produces: routes `/en/experience/`, `/sr/experience/`; anchor ids for each project so Home cards can deep-link later (id = card `id` from Task 4).

- [ ] **Step 1: Write failing test.** Both languages build; each has one `<h1>`; every Home card `id` other than `report-builder` has a matching `id="..."` element on the Experience page; `CvLink` present only if file exists.
- [ ] **Step 2: Run `npm test`.** Expected: FAIL.
- [ ] **Step 3: Port copy and layout from `Experience.dc.html`** (4650px tall at 1280, so extract repeated blocks into components). Update Home `href`s to `experience#<id>`; adjust Task 4 test link expectation accordingly.
- [ ] **Step 4: Run `npm test`.** Expected: PASS.
- [ ] **Step 5: Commit** `add Experience page`.

### Task 6: Case study page

**Files:**
- Create: `src/content/pages/{en,sr}/case-unified-report-builder.json`, `src/pages/[lang]/case/unified-report-builder.astro`, `tests/case.test.ts`

**Interfaces:**
- Consumes: `Base`, collection `pages`, `switchLang` (nested path).
- Produces: routes `/en/case/unified-report-builder/`, `/sr/case/unified-report-builder/`.

- [ ] **Step 1: Write failing test.** Both pages build; the language switcher on the EN page links to `/sr/case/unified-report-builder/` and vice versa (Review Focus 3); Home card 1 resolves to an existing file.
- [ ] **Step 2: Run `npm test`.** Expected: FAIL.
- [ ] **Step 3: Port from `Case.dc.html`** (problem, approach, result sections, metric `15 min → 1–3 s`). Back link to Home.
- [ ] **Step 4: Run `npm test`.** Expected: PASS.
- [ ] **Step 5: Commit** `add case study page`.

### Task 7: About page

**Files:**
- Create: `src/content/pages/{en,sr}/about.json`, `src/pages/[lang]/about.astro`, `tests/about.test.ts`

**Interfaces:**
- Consumes: `Base`, `CvLink`, portrait from `public/images/portrait.png` if the canvas About page uses it.
- Produces: routes `/en/about/`, `/sr/about/`.

- [ ] **Step 1: Write failing test.** Both languages build, one `<h1>`, nav marks About as current (`aria-current="page"`) on these pages and on no other page.
- [ ] **Step 2: Run `npm test`.** Expected: FAIL.
- [ ] **Step 3: Port from `About.dc.html`.**
- [ ] **Step 4: Run `npm test`.** Expected: PASS.
- [ ] **Step 5: Commit** `add About page`.

### Task 8: Deploy workflow, link integrity, SEO, README

**Files:**
- Create: `.github/workflows/deploy.yml`, `tests/links.test.ts`, `public/robots.txt`
- Modify: `README.md`, `src/layouts/Base.astro` (meta description, Open Graph, canonical), `package.json` (add `@astrojs/sitemap`, enable in config)

**Interfaces:**
- Consumes: everything built in Tasks 1-7.
- Produces: workflow on push to `main`: checkout, Node setup, `npm ci`, `npm test`, `npm run build` with `SITE_URL`/`BASE_PATH` from repo variables, upload Pages artifact, deploy with `actions/deploy-pages`. Permissions `pages: write`, `id-token: write`, `contents: read`.

- [ ] **Step 1: Write failing test `tests/links.test.ts`.** Walk every `dist/**/*.html`; for each internal `href`/`src` (starts with the base path), assert the target file (or `index.html` in the target dir) exists. Run the suite twice via env: `BASE_PATH=/my-portfolio` and `BASE_PATH=/` (Review Focus 2). Also assert every page has `<title>`, `meta description`, and `<html lang>` equal to its language.
- [ ] **Step 2: Run `npm test`.** Expected: FAIL on missing meta tags (if any), PASS on links.
- [ ] **Step 3: Add meta/OG/canonical, sitemap, `robots.txt`, workflow.**
- [ ] **Step 4: Run `npm test` for both `BASE_PATH` values.** Expected: PASS.
- [ ] **Step 5: Document in README:** local dev, how to update copy, how to replace the CV PDFs, how to enable Pages (Settings → Pages → Source: GitHub Actions), how to change base/domain.
- [ ] **Step 6: Commit** `add deploy workflow, SEO and docs`.

### Task 9 (after front end is reviewed by the owner): Contact links and CV files

**Files:**
- Modify: `src/components/Contact.astro` (replace `TODO-CONTACT` placeholders), `public/cv/*.pdf` (add)

- [ ] **Step 1: Owner supplies email, LinkedIn, GitHub, CV PDFs (no phone or home address).** Replace placeholders.
- [ ] **Step 2: Run `npm test`.** Expected: PASS, CV links now rendered.
- [ ] **Step 3: Commit** `add contact links and CV`. Verify the deployed site on the Pages URL.

---

## Self-review

- Spec coverage: pages (Tasks 4-7), switcher/i18n (2), header/contact/CV (3, 9), content separation (4), GitHub Pages deploy and base/site config (1, 8), accessibility (focus, reduced motion, aria-current: 1, 4, 7), deferred domain (config only, README in 8). Non-goals (form, CMS, analytics) absent.
- Types: `Lang`, `ui`, `switchLang`, `withBase`, `ProjectCardData` are defined once (Tasks 1, 2, 4) and reused unchanged.
- Known soft spots for the executor: Experience/Case/About copy was not read in detail while planning (the plan points to the canvas files); Task 4 Home links change to `experience#<id>` in Task 5, and its test must be updated in the same commit.
