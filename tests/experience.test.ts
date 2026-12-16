import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { read } from './helpers';

const ids = ['youtarget', 'kan-avto-mobile', 'adwile', 'kan-avto-data-exchange', 'road-safety', 'stackers'];

describe.each(['en', 'sr'] as const)('experience (%s)', (lang) => {
  const html = read(`dist/${lang}/experience/index.html`);

  it('has one h1 and six entries', () => {
    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    expect(html.match(/<article[ >]/g)).toHaveLength(6);
  });

  it('gives every entry an anchor id', () => {
    for (const id of ids) expect(html, id).toContain(`id="${id}"`);
  });

  it('marks Experience as the current nav item', () => {
    expect(html).toMatch(/aria-current="page"[^>]*>Experience|aria-current="page"[^>]*>Iskustvo/);
  });

  it('resolves every Home card deep link to an anchor on this page', () => {
    const home = JSON.parse(readFileSync(`src/content/pages/${lang}/home.json`, 'utf8'));
    const frags = home.work
      .map((w: { href: string }) => w.href.split('#')[1])
      .filter((f: string | undefined): f is string => Boolean(f));
    expect(frags.length).toBeGreaterThan(0);
    for (const f of frags) expect(html, f).toContain(`id="${f}"`);
  });
});
