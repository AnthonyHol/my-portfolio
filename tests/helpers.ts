import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export function htmlFiles(dir = 'dist'): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return htmlFiles(full);
    return full.endsWith('.html') ? [full] : [];
  });
}

export const read = (file: string): string => readFileSync(file, 'utf8');
