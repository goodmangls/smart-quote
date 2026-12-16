import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { sectionHeadings } from '@/features/resources/headings';

const SLUG = 'logistics-insight-issue-1-2026-12-15';

async function open(path: string) {
  window.history.pushState({}, '', path);
  const { default: App } = await import('../../App');
  await act(async () => {
    render(<App />);
  });
}

// heading() alone may wait 5 s, the default limit for a whole test.
vi.setConfig({ testTimeout: 15_000 });

// Loading the whole app can take seconds on a busy machine. Done here, it does
// not count against the first test's time limit.
beforeAll(async () => {
  await import('../../App');
}, 60_000);

// The API never answers: what a sleeping or broken backend looks like.
beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => new Promise(() => {})),
  );
  vi.stubGlobal('scrollTo', vi.fn());
});

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.pushState({}, '', '/');
  document.documentElement.lang = 'en';
});

const heading = (name: RegExp | string) =>
  screen.findByRole('heading', { level: 1, name }, { timeout: 5000 });

describe('/resources', () => {
  it('lists articles in Korean without waiting for the API', async () => {
    await open('/resources');

    expect(await heading('물류 리소스')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /유럽행은 오르고 미주행은 내리는/ })).toHaveAttribute(
      'href',
      `/resources/${SLUG}`,
    );
    expect(document.documentElement.lang).toBe('ko');
    // Lazy page: the title is set in an effect that can run after the heading appears.
    await waitFor(() => expect(document.title).toBe('물류 리소스 | BridgeLogis'));
    expect(fetch).not.toHaveBeenCalled();
  });

  it('filters from ?type= and offers a way out of an empty category', async () => {
    await open('/resources?type=air');
    await heading('물류 리소스');

    expect(screen.getByRole('link', { name: '항공' })).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByRole('link', { name: /유럽행은 오르고/ })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('link', { name: '뉴스레터' }));
    expect(window.location.search).toBe('?type=newsletter');
    expect(screen.getByRole('link', { name: /유럽행은 오르고/ })).toBeInTheDocument();
  });

  it('does not accept an email while there is nowhere to store it', async () => {
    await open('/resources');
    await heading('물류 리소스');

    expect(screen.getByLabelText('이메일')).toBeDisabled();
    expect(screen.getByRole('button', { name: /구독/ })).toBeDisabled();
  });
});

describe('/resources/en', () => {
  it('lists the English articles in English', async () => {
    await open('/resources/en');

    expect(await heading('Logistics resources')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Two markets/ })).toHaveAttribute(
      'href',
      `/resources/en/${SLUG}`,
    );
    expect(document.documentElement.lang).toBe('en');
    expect(document.querySelector('main')?.textContent).not.toMatch(/[가-힣]/);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('switches an article to its translation and back', async () => {
    await open(`/resources/${SLUG}`);
    await heading(/유럽행은 오르고/);

    await userEvent.click(screen.getByRole('link', { name: 'English' }));
    expect(await heading(/Two markets/)).toBeInTheDocument();
    expect(window.location.pathname).toBe(`/resources/en/${SLUG}`);
    await waitFor(() => expect(document.documentElement.lang).toBe('en'));

    await userEvent.click(screen.getByRole('link', { name: '한국어' }));
    expect(await heading(/유럽행은 오르고/)).toBeInTheDocument();
    expect(window.location.pathname).toBe(`/resources/${SLUG}`);
  });

  it('keeps the category when the list changes language', async () => {
    await open('/resources?type=air');
    await heading('물류 리소스');
    await userEvent.click(screen.getByRole('link', { name: 'English' }));

    expect(await heading('Logistics resources')).toBeInTheDocument();
    expect(window.location.search).toBe('?type=air');
    expect(screen.getByText(/There are no articles in this category yet/)).toBeInTheDocument();
  });

  it('says in English that an article does not exist', async () => {
    await open('/resources/en/no-such-article');
    expect(await heading('Page not found')).toBeInTheDocument();
  });

  it('replaces the whole head when moving between pages', async () => {
    const content = (key: string) =>
      [...document.head.querySelectorAll(`meta[property="${key}"], meta[name="${key}"]`)].map(
        (tag) => tag.getAttribute('content'),
      );
    const alternates = () =>
      [...document.head.querySelectorAll('link[hreflang]')].map((tag) => tag.getAttribute('href'));
    const jsonLd = () => document.head.querySelectorAll('script[type="application/ld+json"]');
    const site = 'https://bridgelogis.com/resources';

    await open('/resources/en/no-such-article');
    await waitFor(() => expect(content('robots')).toEqual(['noindex']));

    await userEvent.click(screen.getByRole('link', { name: '전체 글 보기' }));
    await heading('물류 리소스');
    await waitFor(() => expect(content('og:url')).toEqual([site]));
    expect(content('robots')).toEqual([]);
    expect(alternates()).toEqual([site, `${site}/en`]);

    await userEvent.click(screen.getByRole('link', { name: /유럽행은 오르고/ }));
    await heading(/유럽행은 오르고/);
    await userEvent.click(screen.getByRole('link', { name: 'English' }));
    await heading(/Two markets/);
    await waitFor(() => expect(content('og:url')).toEqual([`${site}/en/${SLUG}`]));
    expect(content('og:locale')).toEqual(['en_US']);
    expect(content('og:type')).toEqual(['article']);
    expect(alternates()).toEqual([`${site}/${SLUG}`, `${site}/en/${SLUG}`]);
    expect(jsonLd()).toHaveLength(1);
    expect(JSON.parse(jsonLd()[0].textContent ?? '')).toMatchObject({
      inLanguage: 'en',
      headline: expect.stringContaining('Two markets'),
    });

    await userEvent.click(screen.getByRole('link', { name: 'All articles' }));
    await heading('Logistics resources');
    await waitFor(() => expect(jsonLd()).toHaveLength(0));
  });
});

describe('리소스 menu', () => {
  const toggle = () => screen.getByRole('button', { name: '리소스' });

  it('opens on click and lists only categories that have articles', async () => {
    await open('/resources');
    await heading('물류 리소스');
    expect(screen.queryByRole('link', { name: /이용 가이드/ })).not.toBeInTheDocument();

    await userEvent.click(toggle());
    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: /이용 가이드/ })).toHaveAttribute('href', '/guide');
    expect(screen.getByRole('link', { name: /한 주의 해상/ })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /항공 운임과 화물/ })).not.toBeInTheDocument();
  });

  it('closes on Escape and returns focus to the button', async () => {
    await open('/resources');
    await heading('물류 리소스');
    await userEvent.click(toggle());
    await userEvent.tab();
    await userEvent.keyboard('{Escape}');

    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
    expect(toggle()).toHaveFocus();
  });

  it('closes when an item is followed or the page is clicked', async () => {
    await open('/resources');
    await heading('물류 리소스');
    await userEvent.click(toggle());
    await userEvent.click(screen.getByRole('link', { name: /한 주의 해상/ }));
    expect(window.location.search).toBe('?type=newsletter');
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(toggle());
    await userEvent.click(await heading('물류 리소스'));
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
  });

  it('is closed when the browser restores the page from its cache', async () => {
    await open('/resources');
    await heading('물류 리소스');
    await userEvent.click(toggle());
    const show = (persisted: boolean) =>
      act(() => void window.dispatchEvent(Object.assign(new Event('pageshow'), { persisted })));
    show(false);
    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
    show(true);
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
  });

  it('stays closed when going back to the page it was opened on', async () => {
    await open('/resources');
    await heading('물류 리소스');
    await userEvent.click(toggle());
    await userEvent.click(screen.getByRole('link', { name: /한 주의 해상/ }));
    act(() => window.history.back());

    await waitFor(() =>
      expect(screen.getByRole('link', { name: '전체' })).toHaveAttribute('aria-current', 'page'),
    );
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
  });

  it('shows the list from its top, while a filter and going back keep the position', async () => {
    await open(`/resources/${SLUG}`);
    await heading(/유럽행은 오르고/);
    expect(window.scrollTo).not.toHaveBeenCalled();

    await userEvent.click(toggle());
    await userEvent.click(screen.getByRole('link', { name: '전체 글 보기' }));
    await heading('물류 리소스');
    expect(window.scrollTo).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByRole('link', { name: '뉴스레터' }));
    expect(window.location.search).toBe('?type=newsletter');
    expect(window.scrollTo).toHaveBeenCalledTimes(1);

    await userEvent.click(toggle());
    await userEvent.click(screen.getByRole('link', { name: '전체 글 보기' }));
    expect(window.scrollTo).toHaveBeenCalledTimes(2);

    act(() => window.history.back());
    await waitFor(() => expect(window.location.search).toBe('?type=newsletter'));
    expect(window.scrollTo).toHaveBeenCalledTimes(2);
  });
});

describe('/resources/:slug', () => {
  it('shows the article, its sources and the call to action', async () => {
    await open(`/resources/${SLUG}`);

    expect(await heading(/유럽행은 오르고 미주행은 내리는/)).toBeInTheDocument();
    expect(screen.getByText('2026년 12월 15일')).toBeInTheDocument();
    expect(screen.getByText(/^\d+분 읽기$/)).toBeInTheDocument();
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'KBRIDGE 50주차 물류뉴스' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '견적 시작하기' })).toHaveAttribute('href', '/signup');
    await waitFor(() => expect(document.title).toContain('유럽행은 오르고 미주행은 내리는'));
  });

  it('lists its sections, each pointing at a heading', async () => {
    await open(`/resources/${SLUG}`);
    await heading(/유럽행은 오르고/);
    const contents = screen.getByText('목차').closest('details');
    const links = [...(contents?.querySelectorAll('a') ?? [])];

    expect(links).toHaveLength(8);
    for (const link of links) {
      const id = decodeURIComponent(link.hash.slice(1));
      expect(document.getElementById(id)?.textContent).toBe(link.textContent);
    }
  });

  // An anchor matching an id in the page header would scroll to the header.
  it('uses no id that a heading of some article could get', async () => {
    await open(`/resources/${SLUG}`);
    await heading(/유럽행은 오르고/);
    const ids = [...document.querySelectorAll('header [id], main > * > :not(article) [id]')].map(
      ({ id }) => id,
    );
    expect(ids).toContain('resource_menu');
    for (const id of ids) expect(sectionHeadings(`## ${id}`)[0].id).not.toBe(id);
    expect(sectionHeadings('## Root')[0].id).toBe('root-2');
  });

  it('says so when the article does not exist', async () => {
    await open('/resources/no-such-article');
    expect(await heading('페이지를 찾을 수 없습니다')).toBeInTheDocument();
  });

  it('keeps a mistyped nested address on the not-found page', async () => {
    await open('/resources/no/such/page');
    expect(await heading('페이지를 찾을 수 없습니다')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/resources/no/such/page');
  });
});
