import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { read } from './helpers';

// Expected values come from docs/superpowers/specs/2026-12-19-projects-page-design.md.
describe('projects page (en)', () => {
  const html = read('dist/en/projects/index.html');

  it('has one h1, "My projects"', () => {
    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    expect(html).toMatch(/<h1[^>]*>My projects<\/h1>/);
  });

  it('describes My Life with year, platform and stack chips', () => {
    expect(html).toMatch(/<h2[^>]*>My Life<\/h2>/);
    expect(html).toContain('2026');
    expect(html).toContain('Mobile app, Android');
    for (const chip of ['Expo', 'React Native', 'TypeScript', 'NativeWind', 'Zustand']) expect(html, chip).toMatch(new RegExp(`<li[^>]*>${chip}</li>`));
  });

  it('has five screen cards numbered 01 / 05 to 05 / 05', () => {
    expect(html.match(/<article[ >]/g)).toHaveLength(5);
    for (let i = 1; i <= 5; i++) expect(html).toContain(`0${i} / 05`);
  });

  it('titles the cards in the agreed order', () => {
    const titles = ['Daily diary', 'Product catalog', 'Label recognition', 'Menu and recipes', 'Dishware and tare'];
    const positions = titles.map((t) => html.indexOf(`>${t}</h3>`));
    for (const [i, pos] of positions.entries()) expect(pos, titles[i]).toBeGreaterThan(-1);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
  });

  it('gives every screenshot a non-empty alt text and an existing file', () => {
    const imgs = [...html.matchAll(/<img[^>]*>/g)].map((m) => m[0]).filter((t) => t.includes('/images/projects/my-life/'));
    expect(imgs).toHaveLength(5);
    for (const tag of imgs) {
      expect(tag).toMatch(/alt="[^"]+"/);
      const src = tag.match(/src="[^"]*(\/images\/projects\/my-life\/[^"]+)"/)![1];
      expect(existsSync(`dist${src}`), src).toBe(true);
    }
  });

  it('has previous/next buttons and the demo-data caption', () => {
    expect(html).toContain('aria-label="Previous screen"');
    expect(html).toContain('aria-label="Next screen"');
    expect(html).toContain('Screenshots are taken from the real app running with demo data.');
  });

  it('has no dot indicators', () => {
    expect(html).not.toContain('data-dot');
  });

  it('puts Projects between Experience and About and marks it as the only current item', () => {
    const nav = html.match(/<nav[\s\S]*?<\/nav>/)?.[0] ?? '';
    const labels = [...nav.matchAll(/<a [^>]*>([^<]+)<\/a>/g)].map((m) => m[1]);
    expect(labels).toEqual(['Home', 'Experience', 'Projects', 'About', 'Contact']);
    expect(nav.match(/aria-current="page"/g)).toHaveLength(1);
    expect(nav).toMatch(/aria-current="page"[^>]*>Projects/);
  });

  it('sends the language switcher to the Serbian projects page', () => {
    expect(html).toMatch(/href="[^"]*\/sr\/projects\/"[^>]*hreflang="sr"/);
  });
});

describe('projects page (sr)', () => {
  const html = read('dist/sr/projects/index.html');

  it('has one h1, "Moji projekti", and describes My Life', () => {
    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    expect(html).toMatch(/<h1[^>]*>Moji projekti<\/h1>/);
    expect(html).toMatch(/<h2[^>]*>My Life<\/h2>/);
    expect(html).toContain('Mobilna aplikacija, Android');
  });

  it('has five numbered cards in the agreed order with alt texts and existing images', () => {
    expect(html.match(/<article[ >]/g)).toHaveLength(5);
    for (let i = 1; i <= 5; i++) expect(html).toContain(`0${i} / 05`);
    const titles = ['Dnevnik ishrane', 'Katalog namirnica', 'Čitanje ambalaže', 'Jelovnik i recepti', 'Posuđe i tara'];
    const positions = titles.map((t) => html.indexOf(`>${t}</h3>`));
    for (const [i, pos] of positions.entries()) expect(pos, titles[i]).toBeGreaterThan(-1);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
    const imgs = [...html.matchAll(/<img[^>]*>/g)].map((m) => m[0]).filter((t) => t.includes('/images/projects/my-life/'));
    expect(imgs).toHaveLength(5);
    for (const tag of imgs) expect(tag).toMatch(/alt="[^"]+"/);
  });

  it('has Serbian carousel buttons', () => {
    expect(html).toContain('aria-label="Prethodni ekran"');
    expect(html).toContain('aria-label="Sledeći ekran"');
  });

  it('has five nav items with Projects current, and a switcher to the English projects page', () => {
    const nav = html.match(/<nav[\s\S]*?<\/nav>/)?.[0] ?? '';
    const labels = [...nav.matchAll(/<a [^>]*>([^<]+)<\/a>/g)].map((m) => m[1]);
    expect(labels).toEqual(['Početna', 'Iskustvo', 'Projekti', 'O meni', 'Kontakt']);
    expect(nav).toMatch(/aria-current="page"[^>]*>Projekti/);
    expect(html).toMatch(/href="[^"]*\/en\/projects\/"[^>]*hreflang="en"/);
  });
});

describe('other pages', () => {
  it('show Projects in the English nav only as a plain item', () => {
    const nav = read('dist/en/index.html').match(/<nav[\s\S]*?<\/nav>/)?.[0] ?? '';
    expect(nav).toMatch(/>Projects<\/a>/);
    expect(nav).not.toMatch(/aria-current="page"[^>]*>Projects/);
  });
});
