import type { ResourceCategory } from './categories';
import type { ResourceLanguage } from './language';

interface ResourceText {
  categories: Record<ResourceCategory, string>;
  /** One line under the name in the header menu. */
  categoryHints: Record<ResourceCategory, string>;
  minutes: (count: number) => string;
  nav: {
    label: string;
    resources: string;
    login: string;
    lightMode: string;
    darkMode: string;
  };
  menu: {
    read: string;
    tools: string;
    latest: string;
    quote: string;
    quoteHint: string;
    guide: string;
    guideHint: string;
  };
  list: {
    title: string;
    intro: string;
    description: string;
    filter: string;
    all: string;
    empty: string;
    viewAll: string;
  };
  article: {
    back: string;
    contents: string;
    neighbours: string;
    older: string;
    newer: string;
    table: string;
    photo: string;
    close: string;
  };
  notFound: { title: string; text: string; description: string };
  cta: { title: string; text: string; button: string };
  subscribe: {
    title: string;
    text: string;
    legend: string;
    email: string;
    button: string;
    consent: string;
    status: string;
  };
}

/** Interface text of /resources. Kept out of src/i18n because these pages exist
 *  in two languages, while the app's locale files must all carry every key. */
export const RESOURCE_TEXT: Record<ResourceLanguage, ResourceText> = {
  ko: {
    categories: { newsletter: '뉴스레터', ocean: '해상', air: '항공', market: '시장 분석' },
    categoryHints: {
      newsletter: '한 주의 해상·항공 운임과 물류 소식',
      ocean: '해상 운임과 선복, 항만 소식',
      air: '항공 운임과 화물 공급 소식',
      market: '운임 지수와 시장 흐름 분석',
    },
    minutes: (count) => `${count}분 읽기`,
    nav: {
      label: '주요 메뉴',
      resources: '리소스',
      login: '로그인',
      lightMode: '밝은 화면으로 바꾸기',
      darkMode: '어두운 화면으로 바꾸기',
    },
    menu: {
      read: '읽을거리',
      tools: '도구·안내',
      latest: '최신 글',
      quote: '특송 견적 시작하기',
      quoteHint: 'UPS·DHL·FedEx 운임을 한 번에 비교합니다',
      guide: '이용 가이드',
      guideHint: '견적을 만들고 저장하는 방법',
    },
    list: {
      title: '물류 리소스',
      intro: '해상·항공 운임과 선복, 항만·통관 소식을 화주와 물류 담당자의 눈높이로 정리합니다.',
      description:
        '해상·항공 운임, 선복, 항만·통관 소식을 정리한 주간 뉴스레터와 물류 시장 분석을 모았습니다.',
      filter: '카테고리',
      all: '전체',
      empty: '이 카테고리에는 아직 글이 없습니다.',
      viewAll: '전체 글 보기',
    },
    article: {
      back: '전체 글',
      contents: '목차',
      neighbours: '이전 글과 다음 글',
      older: '이전 글',
      newer: '다음 글',
      table: '표',
      photo: '사진',
      close: '닫기',
    },
    notFound: {
      title: '페이지를 찾을 수 없습니다',
      text: '글이 없거나 주소가 바뀌었습니다.',
      description: '요청하신 페이지가 없거나 주소가 바뀌었습니다.',
    },
    cta: {
      title: '특송 운임을 바로 확인하세요',
      text: 'UPS·DHL·FedEx 운임을 한 번에 비교하고 견적을 저장할 수 있습니다.',
      button: '견적 시작하기',
    },
    subscribe: {
      title: '뉴스레터 구독',
      text: '한 주의 해상·항공 운임과 물류 소식을 이메일로 보내 드립니다.',
      legend: '뉴스레터 구독 신청',
      email: '이메일',
      button: '구독 (준비 중)',
      consent:
        '(필수) 개인정보 수집·이용에 동의합니다. 수집 항목: 이메일 주소 / 이용 목적: 뉴스레터 발송 / 보유 기간: 구독 해지 시까지',
      status: '구독 신청은 준비 중입니다. 지금은 이메일을 수집하지 않습니다.',
    },
  },
  en: {
    categories: { newsletter: 'Newsletter', ocean: 'Ocean', air: 'Air', market: 'Market analysis' },
    categoryHints: {
      newsletter: 'The week in ocean and air freight',
      ocean: 'Ocean rates, space and port news',
      air: 'Air rates and cargo capacity news',
      market: 'Rate indices and market trends',
    },
    minutes: (count) => `${count} min read`,
    nav: {
      label: 'Main menu',
      resources: 'Resources',
      login: 'Login',
      lightMode: 'Switch to light mode',
      darkMode: 'Switch to dark mode',
    },
    menu: {
      read: 'Read',
      tools: 'Tools and help',
      latest: 'Latest article',
      quote: 'Start an express quote',
      quoteHint: 'Compare UPS, DHL and FedEx rates at once',
      guide: 'User guide',
      guideHint: 'How to create and save a quote',
    },
    list: {
      title: 'Logistics resources',
      intro:
        'Ocean and air rates, space, port and customs news from Korea, written for shippers and logistics teams.',
      description:
        'A weekly newsletter and market analysis on ocean and air freight rates, space, ports and customs.',
      filter: 'Categories',
      all: 'All',
      empty: 'There are no articles in this category yet.',
      viewAll: 'View all articles',
    },
    article: {
      back: 'All articles',
      contents: 'In this article',
      neighbours: 'Previous and next articles',
      older: 'Previous article',
      newer: 'Next article',
      table: 'Table',
      photo: 'Photo',
      close: 'Close',
    },
    notFound: {
      title: 'Page not found',
      text: 'This article does not exist or its address has changed.',
      description: 'The page you asked for does not exist or its address has changed.',
    },
    cta: {
      title: 'Check express rates now',
      text: 'Compare UPS, DHL and FedEx rates at once and save your quotes.',
      button: 'Get a quote',
    },
    subscribe: {
      title: 'Subscribe to the newsletter',
      text: 'The week in ocean and air freight, sent to your inbox.',
      legend: 'Newsletter subscription',
      email: 'Email',
      button: 'Subscribe (coming soon)',
      consent:
        '(Required) I agree to the collection and use of my personal data. Data collected: email address / Purpose: sending the newsletter / Kept until: you unsubscribe',
      status: 'Subscriptions are not open yet. We do not collect email addresses for now.',
    },
  },
};
