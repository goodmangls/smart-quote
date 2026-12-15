import { canonicalFor, SITE_ORIGIN } from '../../lib/canonical';
import { CATEGORY_LABELS } from './categories';
import type { Resource } from './parseResource';

export interface PageHead {
  title: string;
  description: string;
  canonical: string;
  ogType: 'website' | 'article';
  image: string;
  jsonLd?: Record<string, unknown>;
  noindex?: boolean;
}

const SHARE_IMAGE = `${SITE_ORIGIN}/og-resources.png`;
const PUBLISHER = {
  '@type': 'Organization',
  name: 'BridgeLogis',
  url: SITE_ORIGIN,
  logo: { '@type': 'ImageObject', url: `${SITE_ORIGIN}/icon-512.png` },
};

export const LIST_HEAD: PageHead = {
  title: '물류 리소스 | BridgeLogis',
  description:
    '해상·항공 운임, 선복, 항만·통관 소식을 정리한 주간 뉴스레터와 물류 시장 분석을 모았습니다.',
  canonical: canonicalFor('/resources'),
  ogType: 'website',
  image: SHARE_IMAGE,
};

export const NOT_FOUND_HEAD: PageHead = {
  title: '페이지를 찾을 수 없습니다 | BridgeLogis',
  description: '요청하신 페이지가 없거나 주소가 바뀌었습니다.',
  canonical: canonicalFor('/resources'),
  ogType: 'website',
  image: SHARE_IMAGE,
  noindex: true,
};

export function articleHead(resource: Resource): PageHead {
  const canonical = canonicalFor(`/resources/${resource.slug}`);
  return {
    title: `${resource.title} | BridgeLogis`,
    description: resource.summary,
    canonical,
    ogType: 'article',
    image: SHARE_IMAGE,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: resource.title,
      description: resource.summary,
      image: [SHARE_IMAGE],
      datePublished: resource.date,
      inLanguage: 'ko-KR',
      articleSection: CATEGORY_LABELS[resource.category],
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
      author: { '@type': 'Organization', name: 'BridgeLogis', url: SITE_ORIGIN },
      publisher: PUBLISHER,
    },
  };
}
