import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { read } from './helpers';

const page = (lang: string) => `dist/${lang}/case/unified-report-builder/index.html`;

describe.each(['en', 'sr'] as const)('case study (%s)', (lang) => {
  const html = () => read(page(lang));

  it('builds with one h1 and three headline stats', () => {
    expect(html().match(/<h1[ >]/g)).toHaveLength(1);
    expect((html().match(/class="[^"]*\bstat\b/g) ?? []).length).toBe(3);
  });

  it('does not ship the canvas placeholder text', () => {
    expect(html()).not.toContain('[Add:');
  });

  it('links back to the experience page in the same language', () => {
    expect(html()).toMatch(new RegExp(`href="[^"]*/${lang}/experience/"[^>]*>(Back to experience|Nazad na iskustvo)`));
  });
});

describe('language switching on a nested page', () => {
  it('EN links to the SR case study and SR to the EN one', () => {
    expect(read(page('en'))).toContain('/sr/case/unified-report-builder/');
    expect(read(page('sr'))).toContain('/en/case/unified-report-builder/');
  });
});

describe('home card 1', () => {
  it('points at a page that exists', () => {
    expect(existsSync(page('en'))).toBe(true);
    expect(existsSync(page('sr'))).toBe(true);
  });
});
