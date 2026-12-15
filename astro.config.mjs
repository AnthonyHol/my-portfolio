// @ts-check
import { defineConfig } from 'astro/config';

// SITE_URL / BASE_PATH let the same build serve a project page, a user page or a custom domain.
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://anthonyhol.github.io',
  base: process.env.BASE_PATH ?? '/my-portfolio',
  trailingSlash: 'always',
  i18n: { locales: ['en', 'sr'], defaultLocale: 'en' },
});
