import { describe, expect, it } from 'vitest';
import { read } from './helpers';

const navCurrent = (html: string) => {
  const nav = html.match(/<nav[\s\S]*?<\/nav>/)?.[0] ?? '';
  return [...nav.matchAll(/<a [^>]*aria-current="page"[^>]*>([^<]*)</g)].map((m) => m[1]);
};

describe.each([
  ['en', 'About'],
  ['sr', 'O meni'],
] as const)('about (%s)', (lang, label) => {
  const html = read(`dist/${lang}/about/index.html`);

  it('has one h1 and the portrait', () => {
    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    expect(html).toMatch(/<img[^>]*portrait\.webp/);
  });

  it('links to experience instead of listing employers; shows 3 education items and 1 certification', () => {
    expect(html).not.toMatch(/class="[^"]*\bemployer\b/);
    expect(html).toMatch(new RegExp(`href="[^"]*/${lang}/experience/"[^>]*>\\s*(View my experience|Pogledaj moje iskustvo)`));
    expect((html.match(/class="[^"]*\bedu\b/g) ?? []).length).toBe(3);
    expect((html.match(/class="[^"]*\bcert\b/g) ?? []).length).toBe(1);
  });

  it('marks only About as the current nav item', () => {
    expect(navCurrent(html)).toEqual([label]);
  });

  it('does not mark About on other pages', () => {
    expect(navCurrent(read(`dist/${lang}/index.html`))).not.toContain(label);
    expect(navCurrent(read(`dist/${lang}/experience/index.html`))).not.toContain(label);
  });
});
