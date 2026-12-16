import { describe, expect, it } from 'vitest';
import { htmlFiles, read } from './helpers';

// Contact links (mailto, profile URLs) legitimately keep the original spelling, so whole anchors to them are ignored.
const visible = (file: string) =>
  read(file)
    .replace(/<a [^>]*href="(?:mailto:|https:\/\/)[^"]*"[^>]*>[\s\S]*?<\/a>/g, '')
    .replace(/\shref="[^"]*"/g, '');
const pages = (lang: 'en' | 'sr') => htmlFiles().filter((f) => f.startsWith(`dist/${lang}/`));

describe('the name is spelled per language', () => {
  it.each(pages('sr'))('%s uses "Anton Holkin" and never "Kholkin"', (file) => {
    const html = visible(file);
    expect(html).not.toMatch(/Kholkin/i);
    expect(html).toContain('Anton Holkin');
  });

  it.each(pages('en'))('%s uses "Anton Kholkin" and never "Holkin"', (file) => {
    const html = visible(file);
    expect(html).not.toMatch(/\bHolkin/i);
    expect(html).toContain('Anton Kholkin');
  });
});
