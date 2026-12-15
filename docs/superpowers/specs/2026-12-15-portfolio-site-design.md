# Portfolio site: design

Date: 2026-12-15
Status: draft, awaiting approval

## Intent

A personal portfolio for Anton Kholkin (Python backend developer), built from the
Claude design canvas "Портфолио — дизайн страниц" (https://claude.ai/artifact/YWec7tzXkGpjr3mGWfHP3m).
The owner wants a reliable, low-maintenance site, free to host.

## Scope (from the design canvas)

Four pages, each in English and Serbian:

- Home: hero with portrait, "Selected work" (six project cards with a headline metric), "What I work with".
- Experience
- Case study (Unified report builder)
- About

Shared header: logo "cv.", nav (Home, Experience, About, Contact), language switcher (EN/SR).
Contact is an anchor (`#contact`) with plain links (email, LinkedIn, GitHub). No form.
A "Download CV" link points to a PDF.

## Goals

- Static output, no server, no runtime dependencies that can break.
- Free hosting on GitHub Pages, deploy on push to `main`.
- Copy lives in content files, separate from markup, so editing text never touches layout.
- Matches the canvas visually (Roboto, accent `#2F3DF2`, card colors from the design).
- Accessible (semantic HTML, focus styles, reduced-motion, contrast) as in the canvas.

## Non-goals

- Contact form, comments, CMS, analytics, blog.
- Custom domain now (deferred; must stay a config-only change).

## Constraints

- Free GitHub Pages requires a public repository: nothing secret in the repo.
- The CV PDF is public and indexable: use a version without phone or home address.

## Approaches considered

1. **Astro, static build, GitHub Pages (chosen).** Components and layouts remove duplication, built-in i18n routing, content files per language, ships plain HTML.
2. Plain HTML/CSS: simplest, but 4 pages x 2 languages means 8 files with copied header/footer.
3. Next.js: needless dependencies and upgrade churn for static content.

Hosting alternatives (Cloudflare Pages, Netlify) are free too, but GitHub Pages avoids another account.

## Decisions

- Stack: Astro + TypeScript, plain CSS with variables (no Tailwind).
- Routing: `/en/...` and `/sr/...`; `/` redirects to `/en/`.
- Content: `src/content/{en,sr}/` (projects, experience, about); UI strings in one dictionary per language.
- Project card illustrations: inline SVG copied from the canvas, one component per illustration.
- CV: `public/cv/anton-kholkin-cv-{en,sr}.pdf`, stable file names; link built with `import.meta.env.BASE_URL`.
- Deploy: GitHub Actions workflow (official Astro action), Pages source set to "GitHub Actions".
- Repo name stays `my-portfolio` for now; `site` and `base` live in `astro.config.mjs`, so renaming the repo or adding a domain is a one-line change.

## Left to the builder

- Exact content-collection schema, component split, and SVG extraction.
- Serbian copy: the canvas shows the switcher but the owner supplies or approves the translation.
- Page titles, meta descriptions, Open Graph tags, sitemap.
- Whether the Serbian CV exists yet (link hidden until the file is present).

## Open items

- Custom domain (later).
- Final contact links.
