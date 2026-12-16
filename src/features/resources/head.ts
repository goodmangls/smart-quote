import { canonicalFor, SITE_ORIGIN } from '../../lib/canonical';
import { RESOURCE_LANGUAGES, resourcesPath, type ResourceLanguage } from './language';
import type { Resource } from './parseResource';
import { hasArticle } from './resources';
import { RESOURCE_TEXT } from './text';

export interface PageHead {
  language: ResourceLanguage;
  title: string;
  description: string;
  canonical: string;
  ogType: 'website' | 'article';
  image: string;
  /** The same page in each language, itself included. Absent when it has only one. */
  alternates?: Record<ResourceLanguage, string>;
  jsonLd?: Record<string, unknown>;
  noindex?: boolean;
}

export type MetaTag = [attribute: 'name' | 'property', key: string, content: string];

/** Every <meta> a resource page sets, for the static HTML and for moving between
 *  pages in the browser. */
export function metaTags(head: PageHead): MetaTag[] {
  return [
    ['name', 'description', head.description],
    ['property', 'og:title', head.title],
    ['property', 'og:description', head.description],
    ['property', 'og:type', head.ogType],
    ['property', 'og:url', head.canonical],
    ['name', 'twitter:title', head.title],
    ['name', 'twitter:description', head.description],
    ['property', 'og:locale', head.language === 'ko' ? 'ko_KR' : 'en_US'],
    ['property', 'og:image', head.image],
    ['property', 'og:image:width', '1200'],
    ['property', 'og:image:height', '630'],
    ['name', 'twitter:image', head.image],
    ...(head.noindex ? [['name', 'robots', 'noindex'] satisfies MetaTag] : []),
  ];
}

/** Marks the page's own structured data, next to the site-wide blocks in index.html. */
export const PAGE_JSON_LD_ID = 'page-json-ld';

const SHARE_IMAGE: Record<ResourceLanguage, string> = {
  ko: `${SITE_ORIGIN}/og-resources.png`,
  en: `${SITE_ORIGIN}/og-resources-en.png`,
};
const PUBLISHER = {
  '@type': 'Organization',
  name: 'BridgeLogis',
  url: SITE_ORIGIN,
  logo: { '@type': 'ImageObject', url: `${SITE_ORIGIN}/icon-512.png` },
};

const alternates = (slug?: string): Record<ResourceLanguage, string> => ({
  ko: canonicalFor(resourcesPath('ko', slug)),
  en: canonicalFor(resourcesPath('en', slug)),
});

export function listHead(language: ResourceLanguage): PageHead {
  const { title, description } = RESOURCE_TEXT[language].list;
  return {
    language,
    title: `${title} | BridgeLogis`,
    description,
    canonical: canonicalFor(resourcesPath(language)),
    ogType: 'website',
    image: SHARE_IMAGE[language],
    alternates: alternates(),
  };
}

export function notFoundHead(language: ResourceLanguage): PageHead {
  const { title, description } = RESOURCE_TEXT[language].notFound;
  return {
    language,
    title: `${title} | BridgeLogis`,
    description,
    canonical: canonicalFor(resourcesPath(language)),
    ogType: 'website',
    image: SHARE_IMAGE[language],
    noindex: true,
  };
}

export function articleHead(resource: Resource, language: ResourceLanguage): PageHead {
  const canonical = canonicalFor(resourcesPath(language, resource.slug));
  const translated = RESOURCE_LANGUAGES.every((other) => hasArticle(other, resource.slug));
  return {
    language,
    title: `${resource.title} | BridgeLogis`,
    description: resource.summary,
    canonical,
    ogType: 'article',
    image: SHARE_IMAGE[language],
    ...(translated && { alternates: alternates(resource.slug) }),
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: resource.title,
      description: resource.summary,
      image: [SHARE_IMAGE[language]],
      datePublished: resource.date,
      inLanguage: language === 'ko' ? 'ko-KR' : 'en',
      articleSection: RESOURCE_TEXT[language].categories[resource.category],
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
      author: { '@type': 'Organization', name: 'BridgeLogis', url: SITE_ORIGIN },
      publisher: PUBLISHER,
    },
  };
}
