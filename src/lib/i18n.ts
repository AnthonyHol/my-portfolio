import { en } from '../i18n/en';
import { sr } from '../i18n/sr';
import type { UiStrings } from '../i18n/ui';
import { withBase } from './url';

export type Lang = 'en' | 'sr';
export const langs: Lang[] = ['en', 'sr'];
export const langNames: Record<Lang, string> = { en: 'English', sr: 'Srpski' };

/** Languages the Projects page exists in. Serbian is added in the Serbian step. */
export const projectsLangs: Lang[] = ['en', 'sr'];

const dictionaries: Record<Lang, UiStrings> = { en, sr };

export function ui(lang: Lang): UiStrings {
  return dictionaries[lang];
}

/** Same page in another language. `path` has no language prefix and no base, e.g. "/experience/". */
export function switchLang(path: string, to: Lang): string {
  return withBase(`/${to}${path}`);
}
