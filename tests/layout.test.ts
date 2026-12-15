import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { htmlFiles, read } from './helpers';

const pageFiles = () => htmlFiles().filter((f) => /dist\/(en|sr)\//.test(f));

describe('header', () => {
  it('has four nav links on the English home page', () => {
    const html = read('dist/en/index.html');
    const nav = html.match(/<nav[\s\S]*?<\/nav>/)?.[0] ?? '';
    expect(nav.match(/<a /g)).toHaveLength(4);
  });

  it('links the language switcher to the Serbian home page', () => {
    const html = read('dist/en/index.html');
    expect(html).toMatch(/href="[^"]*\/sr\/"[^>]*hreflang="sr"/);
  });

  it('marks exactly one nav item as the current page', () => {
    const nav = read('dist/en/index.html').match(/<nav[\s\S]*?<\/nav>/)?.[0] ?? '';
    expect(nav.match(/aria-current="page"/g)).toHaveLength(1);
  });
});

describe('contact block', () => {
  it('exists on every language page', () => {
    const files = pageFiles();
    expect(files.length).toBeGreaterThan(0);
    for (const f of files) expect(read(f), f).toContain('id="contact"');
  });
});

describe('contact links', () => {
  it.each(['en', 'sr'])('%s pages carry the real email, GitHub and LinkedIn links', (lang) => {
    const html = read(`dist/${lang}/index.html`);
    const contact = html.match(/<section id="contact"[\s\S]*?<\/section>/)?.[0] ?? '';
    expect(contact).toContain('href="mailto:kholkin.anthony@gmail.com"');
    expect(contact).toContain('href="https://github.com/AnthonyHol"');
    expect(contact).toContain('href="https://www.linkedin.com/in/anthony-kholkin-b1172330b/"');
  });

  it('ships no placeholder contact values', () => {
    for (const f of htmlFiles()) {
      const html = read(f);
      expect(html, f).not.toContain('example.com');
      expect(html, f).not.toContain('your-profile');
    }
  });
});

describe('CV link', () => {
  it('is not rendered while no CV file exists', () => {
    const hasPdf = existsSync('public/cv/anton-kholkin-cv-en.pdf') || existsSync('public/cv/anton-kholkin-cv-sr.pdf');
    if (hasPdf) return;
    for (const f of htmlFiles()) expect(read(f), f).not.toContain('/cv/');
  });
});
