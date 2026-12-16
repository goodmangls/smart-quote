import { render as renderPlain, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { FixedLanguage } from '@/contexts/LanguageContext';
import { MarkdownBody } from '../components/MarkdownBody';
import { GLOSSARY } from '../glossary';
import type { ResourceLanguage } from '../language';
import { RESOURCES } from '../resources';

const render = (body: string, language: ResourceLanguage = 'ko') =>
  renderPlain(
    <FixedLanguage language={language}>
      <MarkdownBody>{body}</MarkdownBody>
    </FixedLanguage>,
  ).container;

const terms = (container: HTMLElement) =>
  [...container.querySelectorAll('button[aria-haspopup]')].map((button) => button.textContent);

// jsdom has no Popover API.
beforeEach(() => {
  Object.defineProperty(HTMLElement.prototype, 'popover', { value: null, configurable: true });
});

const removePopoverApi = () => Reflect.deleteProperty(HTMLElement.prototype, 'popover');
afterEach(removePopoverApi);

describe('glossary terms in an article', () => {
  it('shows plain text in a browser that cannot open the explanation', () => {
    removePopoverApi();
    const container = render('미주 선복이 부족합니다.');
    expect(terms(container)).toEqual([]);
    expect(container.querySelector('p')).toHaveTextContent('미주 선복이 부족합니다.');
  });

  it('opens the explanation of the term', () => {
    const container = render('미주 선복이 부족합니다.');
    const target = screen.getByRole('button', { name: '선복' }).getAttribute('popovertarget');
    const panel = container.querySelector(`#${target}`);
    expect(panel).toHaveAttribute('popover', 'auto');
    expect(panel).toHaveTextContent('화물을 실을 수 있는 공간');
    expect(container.querySelector('p')).toHaveTextContent('미주 선복이 부족합니다.');
  });

  it('keeps the explanation in the visible part of a zoomed screen', () => {
    vi.stubGlobal('visualViewport', {
      scale: 2,
      offsetLeft: 100,
      offsetTop: 50,
      width: 195,
      height: 332,
    });
    const container = render('미주 선복이 부족합니다.');
    screen.getByRole('button', { name: '선복' }).click();
    const { left, width } = container.querySelector<HTMLElement>('#glossary_space')!.style;
    expect(left).toBe('108px');
    expect(width).toBe('179px');
    vi.unstubAllGlobals();
  });

  it('has no term buttons in the static HTML, which cannot place the explanation', () => {
    const html = renderToString(
      <FixedLanguage language='ko'>
        <MarkdownBody>미주 선복이 부족합니다.</MarkdownBody>
      </FixedLanguage>,
    );
    expect(html).toContain('미주 ');
    expect(html).toContain('화물을 실을 수 있는 공간');
    expect(html).not.toContain('aria-haspopup');
  });

  it('marks only the first use', () => {
    expect(terms(render('선복과 선복\n\n- 선복'))).toEqual(['선복']);
  });

  it('prefers the longest term and does not reuse a part of it', () => {
    const body = 'Blank sailings rise. More blank sailings. 737 sailings.';
    expect(terms(render(body, 'en'))).toEqual(['Blank sailings', 'sailings']);
  });

  it('accepts Korean around a term but not a longer word or number', () => {
    expect(terms(render('1,000TEU급, XLCL, LCLX, 140HQ, LCL은'))).toEqual(['TEU', 'LCL']);
  });

  it('leaves headings and links alone', () => {
    expect(terms(render('## 선복 동향\n\n[TEU **LCL**](https://example.com)'))).toEqual([]);
  });

  it('finds terms in bold text and tables', () => {
    expect(terms(render('**올해 결항**\n\n| 지표 |\n|---|\n| KCCI (한국발) |'))).toEqual([
      '결항',
      'KCCI',
    ]);
  });
});

describe('GLOSSARY', () => {
  it('has unique ids and spellings', () => {
    const ids = GLOSSARY.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+$/);
    for (const language of ['ko', 'en'] as const) {
      const words = GLOSSARY.flatMap((entry) => entry[language].match);
      expect(new Set(words).size).toBe(words.length);
    }
  });

  it.each(['ko', 'en'] as const)('explains all terms of the first issue in %s', (language) => {
    const issue = RESOURCES[language].find(({ slug }) =>
      slug.startsWith('logistics-insight-issue-1-'),
    );
    expect(terms(render(issue!.body, language))).toHaveLength(16);
  });
});
