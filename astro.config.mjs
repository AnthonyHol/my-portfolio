// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// SITE_URL / BASE_PATH let the same build serve a project page, a user page or a custom domain.
export default defineConfig({
  site: process.env.SITE_URL || 'https://anthonyhol.github.io',
  base: process.env.BASE_PATH || '/my-portfolio',
  trailingSlash: 'always',
  integrations: [sitemap({ i18n: { defaultLocale: 'en', locales: { en: 'en', sr: 'sr' } } })],
  i18n: { locales: ['en', 'sr'], defaultLocale: 'en' },
});
