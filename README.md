# my-portfolio

Bilingual (EN / SR) static portfolio of Anton Kholkin, built with [Astro](https://astro.build) and published on GitHub Pages.

## Develop

```bash
npm install
npm run dev        # http://localhost:4321/my-portfolio/
npm test           # builds the site, then runs the checks in tests/
npm run check      # type check
```

## Where things live

| What | Where |
| --- | --- |
| Page copy (per language) | `src/content/pages/{en,sr}/<page>.json` |
| Interface strings (menu, buttons) | `src/i18n/{en,sr}.ts` |
| Pages | `src/pages/[lang]/` |
| Shared layout, header, footer, contact | `src/layouts/`, `src/components/` |
| Colors and fonts | `src/styles/tokens.css` |
| Photo | `public/images/portrait.webp` (original in `design/`, not served) |
| CV PDF | `public/cv/anton-kholkin-cv-en.pdf`, `anton-kholkin-cv-sr.pdf` |

Every English text needs a Serbian twin: the build fails if a language file or a field is missing. The Serbian copy is a draft until the owner has reviewed it.

### Updating the CV

Replace the PDF in `public/cv/` and keep the file name, so existing links keep working. The "Download CV" link appears only when the file exists. The repository is public, so use a version without phone number or home address.

## Deploy (GitHub Pages)

1. Push to GitHub, then **Settings > Pages > Source: GitHub Actions**.
2. Every push to `main` runs `.github/workflows/deploy.yml`: type check, tests, build, publish.
3. The site is served at `https://<user>.github.io/<repository>/`.

### Different repository name or a custom domain

`site` and `base` come from `astro.config.mjs` and can be overridden without code changes, via repository variables (**Settings > Secrets and variables > Actions > Variables**):

| Variable | Example | Meaning |
| --- | --- | --- |
| `SITE_URL` | `https://anton.dev` | Public address of the site |
| `BASE_PATH` | `/` | Sub-path; `/` when served from the domain root |

- Repository named `<user>.github.io`, or a custom domain: set `BASE_PATH` to `/`.
- Custom domain: also add it under Settings > Pages and create the DNS records GitHub shows.

Note: `npm test` checks links for the default `/my-portfolio` base and for `/`. Run it without these variables set.
