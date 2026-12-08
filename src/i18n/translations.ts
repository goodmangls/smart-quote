export type Language = 'en' | 'ko' | 'cn' | 'ja';

// BCP 47 tags for the app's language codes ('cn' is not a valid tag). Used for
// the document's lang attribute, which screen readers use to pick a voice.
export const LANGUAGE_TAGS: Record<Language, string> = { en: 'en', ko: 'ko', cn: 'zh-CN', ja: 'ja' };

import ko from './locales/ko.json';
import en from './locales/en.json';
import cn from './locales/cn.json';
import ja from './locales/ja.json';

export const translations: Record<Language, Record<string, string>> = {
  en,
  ko,
  cn,
  ja,
};
