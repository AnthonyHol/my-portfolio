import { execFileSync } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { htmlFiles, read } from './helpers';

/** Every internal href/src in `dir` must resolve to a file, and must carry the site base. */
function brokenLinks(dir: string, base: string): string[] {
  const broken: string[] = [];
  for (const file of htmlFiles(dir)) {
    const html = read(file);
    for (const m of html.matchAll(/\s(?:href|src)="(\/[^"]*)"/g)) {
      const url = m[1].split('#')[0].split('?')[0];
      if (url.startsWith('//') || url === '') continue;
      if (base !== '/' && !url.startsWith(`${base}/`) && url !== base) {
        broken.push(`${file}: ${url} is missing base ${base}`);
        continue;
      }
      const rel = base === '/' ? url : url.slice(base.length);
      const target = join(dir, rel);
      const ok = rel.endsWith('/') ? existsSync(join(target, 'index.html')) : existsSync(target) || existsSync(join(target, 'index.html'));
      if (!ok) broken.push(`${file}: ${url}`);
    }
  }
  return broken;
}

describe('internal links', () => {
  it('resolve with the default sub-path base', () => {
    expect(brokenLinks('dist', '/my-portfolio')).toEqual([]);
  });

  describe('when served from the domain root', () => {
    beforeAll(() => {
      rmSync('.tmp/dist-root', { recursive: true, force: true });
      execFileSync('npx', ['astro', 'build', '--outDir', '.tmp/dist-root'], {
        env: { ...process.env, BASE_PATH: '/' },
        stdio: 'pipe',
      });
    }, 120_000);

    it('resolve with base "/"', () => {
      expect(brokenLinks('.tmp/dist-root', '/')).toEqual([]);
    });
  });
});

describe('seo', () => {
  const pages = htmlFiles().filter((f) => /dist\/(en|sr)\//.test(f));

  it.each(pages)('%s has title, description, canonical, og tags and matching lang', (file) => {
    const html = read(file);
    const lang = file.match(/dist\/(en|sr)\//)![1];
    expect(html).toMatch(/<title>[^<]+<\/title>/);
    expect(html).toMatch(/<meta name="description" content="[^"]+"/);
    expect(html).toMatch(/<link rel="canonical" href="https:\/\/[^"]+"/);
    expect(html).toMatch(/<meta property="og:title" content="[^"]+"/);
    expect(html).toContain(`<html lang="${lang}"`);
  });

  it('keeps the 404 page out of search results and out of language alternates', () => {
    const html = read('dist/404.html');
    expect(html).toContain('noindex');
    expect(html).not.toContain('rel="alternate"');
  });

  it('publishes a sitemap and robots.txt that point at the configured site', () => {
    expect(existsSync('dist/sitemap-index.xml')).toBe(true);
    const robots = read('dist/robots.txt');
    expect(robots).toMatch(/Sitemap: https:\/\/[^\s]+\/sitemap-index\.xml/);
    expect(read('dist/sitemap-0.xml')).not.toContain('404');
  });
});
