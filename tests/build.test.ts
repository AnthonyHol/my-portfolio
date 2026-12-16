import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('site shell', () => {
  it('redirects / to /en/', () => {
    const html = readFileSync('dist/index.html', 'utf8');
    expect(html).toContain('/en/');
  });

  it('has a 404 page', () => {
    expect(existsSync('dist/404.html')).toBe(true);
  });
});
