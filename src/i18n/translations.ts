export type Language = 'en' | 'ko';

// BCP 47 tags for the app's language codes. Used for the document's lang
// attribute, which screen readers use to pick a voice. Japanese and Chinese were
// dropped on 2026-12-17.
export const LANGUAGE_TAGS: Record<Language, string> = { en: 'en', ko: 'ko' };

export const isLanguage = (value: unknown): value is Language =>
  typeof value === 'string' && Object.hasOwn(LANGUAGE_TAGS, value);

import ko from './locales/ko.json';
import en from './locales/en.json';

export const translations: Record<Language, Record<string, string>> = {
  en,
  ko,
};
