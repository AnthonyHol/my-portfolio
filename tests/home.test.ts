import { describe, expect, it } from 'vitest';
import { read } from './helpers';

const count = (html: string, cls: string) =>
  (html.match(new RegExp(`class="[^"]*\\b${cls}\\b`, 'g')) ?? []).length;

describe.each(['en', 'sr'] as const)('home (%s)', (lang) => {
  const html = read(`dist/${lang}/index.html`);

  it('has exactly one h1', () => {
    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
  });

  it('shows six project cards', () => {
    expect(count(html, 'pcard')).toBe(6);
  });

  it('draws an illustration inside every project card', () => {
    const cards = html.split(/<a[^>]*class="[^"]*\bpcard\b/).slice(1);
    expect(cards).toHaveLength(6);
    for (const c of cards) expect(c.split('</a>')[0]).toContain('<svg');
  });

  it('shows the AI section without tool cards, and four stack groups', () => {
    expect(html).toContain('OpenSpec');
    expect(count(html, 'tool')).toBe(0);
    expect(count(html, 'stack-group')).toBe(4);
  });

  it('links the first card to the case study and the rest to experience', () => {
    const hrefs = [...html.matchAll(/<a[^>]*class="[^"]*\bpcard\b[^"]*"[^>]*href="([^"]+)"|<a[^>]*href="([^"]+)"[^>]*class="[^"]*\bpcard\b/g)].map((m) => m[1] ?? m[2]);
    expect(hrefs).toHaveLength(6);
    expect(hrefs[0]).toMatch(new RegExp(`/${lang}/case/unified-report-builder/$`));
    for (const h of hrefs.slice(1)) expect(h).toMatch(new RegExp(`/${lang}/experience/(#[a-z-]+)?$`));
  });
});

describe('home metrics (en)', () => {
  const html = read('dist/en/index.html');
  it.each(['15–16 min → 1–3 s', '50+ s → 5–7 s', '100+ APIs', '85% accuracy', '30 min → 1 min', '83% accuracy'])(
    'shows %s',
    (metric) => expect(html).toContain(metric),
  );

  it('uses the portrait image with alt text', () => {
    expect(html).toMatch(/<img[^>]*src="[^"]*\/images\/portrait\.webp"[^>]*alt="Portrait of Anton Kholkin"|<img[^>]*alt="Portrait of Anton Kholkin"[^>]*src="[^"]*\/images\/portrait\.webp"/);
  });
});
