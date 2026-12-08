import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { LanguageProvider, EnglishOnly, useLanguage } from '../LanguageContext';
import { translations } from '@/i18n/translations';

const Probe = ({ id }: { id: string }) => {
  const { language, t } = useLanguage();
  return <p data-testid={id}>{`${language}:${t('auth.signin')}`}</p>;
};

afterEach(() => {
  localStorage.removeItem('smartQuoteLanguage');
  vi.unstubAllGlobals();
  window.history.pushState({}, '', '/');
});

describe('EnglishOnly', () => {
  // Sign-in screens are what an overseas partner sees first. A Korean admin's
  // saved preference (or an in-session switch) must not turn them Korean.
  it('renders English inside even when Korean is selected', () => {
    localStorage.setItem('smartQuoteLanguage', 'ko');
    render(
      <LanguageProvider>
        <Probe id='outside' />
        <EnglishOnly>
          <Probe id='inside' />
        </EnglishOnly>
      </LanguageProvider>,
    );

    expect(screen.getByTestId('inside')).toHaveTextContent(`en:${translations.en['auth.signin']}`);
    expect(screen.getByTestId('outside')).toHaveTextContent(`ko:${translations.ko['auth.signin']}`);
  });

  it('leaves the saved preference alone, so the app is Korean again after sign-in', () => {
    localStorage.setItem('smartQuoteLanguage', 'ko');
    render(
      <LanguageProvider>
        <EnglishOnly>
          <Probe id='inside' />
        </EnglishOnly>
      </LanguageProvider>,
    );
    expect(localStorage.getItem('smartQuoteLanguage')).toBe('ko');
  });
});

// Route wiring: the wrapper is useless if a route forgets it. The landing page
// is included: like sign-in, it is what an overseas partner sees first.
describe('partner-facing public routes', () => {
  it.each(['/', '/login', '/signup'])(
    '%s is English for a Korean-preferring visitor',
    async (path) => {
      localStorage.setItem('smartQuoteLanguage', 'ko');
      // Signed out: the session refresh is rejected.
      vi.stubGlobal(
        'fetch',
        vi.fn(async () => new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401 })),
      );
      window.history.pushState({}, '', path);
      const { default: App } = await import('../../App');

      await act(async () => {
        render(<App />);
      });

      const heading = await screen.findByRole('heading', { level: 1 }, { timeout: 5000 });
      expect(heading.textContent).not.toMatch(/[가-힣]/);
      expect(document.body.textContent ?? '').not.toContain(translations.ko['auth.signin']);
    },
  );
});

// WCAG 3.1.1: the document language must follow the screen's language, or
// screen readers read Korean/Japanese/Chinese text with an English voice.
describe('document language tag', () => {
  afterEach(() => {
    document.documentElement.lang = 'en';
  });

  const Switcher = () => {
    const { setLanguage } = useLanguage();
    return <button onClick={() => setLanguage('cn')}>cn</button>;
  };

  it('tags <html> with the selected language as BCP 47 and follows switches', () => {
    localStorage.setItem('smartQuoteLanguage', 'ko');
    render(
      <LanguageProvider>
        <Switcher />
      </LanguageProvider>,
    );
    expect(document.documentElement.lang).toBe('ko');

    act(() => screen.getByText('cn').click());
    expect(document.documentElement.lang).toBe('zh-CN');
  });

  it('keeps <html> English while an EnglishOnly screen is mounted, then restores', () => {
    localStorage.setItem('smartQuoteLanguage', 'ja');
    const tree = (showSignIn: boolean) => (
      <LanguageProvider>{showSignIn && <EnglishOnly><Probe id='inside' /></EnglishOnly>}</LanguageProvider>
    );
    const { rerender } = render(tree(true));
    expect(document.documentElement.lang).toBe('en');

    rerender(tree(false));
    expect(document.documentElement.lang).toBe('ja');
  });
});
