import { describe, expect, it } from 'vitest';
import { en } from '../src/i18n/en';
import { sr } from '../src/i18n/sr';
import { switchLang } from '../src/lib/i18n';

function flatten(obj: object, prefix = ''): string[] {
  return Object.entries(obj as Record<string, unknown>).flatMap(([k, v]) =>
    typeof v === 'object' && v !== null
      ? flatten(v, `${prefix}${k}.`)
      : [`${prefix}${k}`],
  );
}

describe('ui dictionaries', () => {
  it('have identical keys in en and sr', () => {
    expect(flatten(sr).sort()).toEqual(flatten(en).sort());
  });

  it('have no empty strings', () => {
    for (const dict of [en, sr]) {
      for (const key of flatten(dict)) {
        const value = key.split('.').reduce<any>((o, k) => o[k], dict);
        expect(value, key).not.toBe('');
      }
    }
  });
});

describe('switchLang', () => {
  it('keeps a top-level page', () => {
    expect(switchLang('/experience/', 'sr').endsWith('/sr/experience/')).toBe(true);
  });

  it('keeps a nested page', () => {
    expect(
      switchLang('/case/unified-report-builder/', 'en').endsWith('/en/case/unified-report-builder/'),
    ).toBe(true);
  });

  it('maps the home page', () => {
    expect(switchLang('/', 'sr').endsWith('/sr/')).toBe(true);
  });
});
