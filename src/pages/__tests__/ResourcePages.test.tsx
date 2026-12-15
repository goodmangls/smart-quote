import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const SLUG = 'logistics-insight-issue-1-2026-12-15';

async function open(path: string) {
  window.history.pushState({}, '', path);
  const { default: App } = await import('../../App');
  await act(async () => {
    render(<App />);
  });
}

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
    expect(screen.getByRole('link', { name: /물류 인사이트 제1호/ })).toHaveAttribute(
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
    expect(screen.queryByRole('link', { name: /제1호/ })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('link', { name: '뉴스레터' }));
    expect(window.location.search).toBe('?type=newsletter');
    expect(screen.getByRole('link', { name: /제1호/ })).toBeInTheDocument();
  });

  it('does not accept an email while there is nowhere to store it', async () => {
    await open('/resources');
    await heading('물류 리소스');

    expect(screen.getByLabelText('이메일')).toBeDisabled();
    expect(screen.getByRole('button', { name: /구독/ })).toBeDisabled();
  });
});

describe('/resources/:slug', () => {
  it('shows the article, its sources and the call to action', async () => {
    await open(`/resources/${SLUG}`);

    expect(await heading(/물류 인사이트 제1호/)).toBeInTheDocument();
    expect(screen.getByText('2026년 12월 15일')).toBeInTheDocument();
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'KBRIDGE 50주차 물류뉴스' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '견적 시작하기' })).toHaveAttribute('href', '/signup');
    await waitFor(() => expect(document.title).toContain('물류 인사이트 제1호'));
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
