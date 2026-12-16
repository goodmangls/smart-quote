import { useLanguage } from '@/contexts/LanguageContext';

/** Languages the articles are published in. The app itself has more. */
export const RESOURCE_LANGUAGES = ['ko', 'en'] as const;

export type ResourceLanguage = (typeof RESOURCE_LANGUAGES)[number];

/** Readers of any other app language get the English pages. */
export function toResourceLanguage(language: string): ResourceLanguage {
  return language === 'ko' ? 'ko' : 'en';
}

/** Korean keeps the addresses it was published under; English sits below /en. */
export function resourcesPath(language: ResourceLanguage, slug?: string): string {
  const list = language === 'ko' ? '/resources' : '/resources/en';
  return slug ? `${list}/${slug}` : list;
}

/** The language of the current resource page, set by <FixedLanguage>. */
export function useResourceLanguage(): ResourceLanguage {
  return toResourceLanguage(useLanguage().language);
}
