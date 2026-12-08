import { render } from '@testing-library/react';
import { installIntersectionObserverStub } from '@/test/intersectionObserverStub';
import { LanguageProvider } from '@/contexts/LanguageContext';
import UserGuidePage from '../UserGuidePage';

vi.mock('@/components/layout/Header', () => ({ Header: () => null }));
vi.mock('@/components/layout/Footer', () => ({ Footer: () => null }));
vi.mock('@/components/ui/InteractiveDotGrid', () => ({ InteractiveDotGrid: () => null }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: null }) }));

describe('UserGuidePage language tag (WCAG 3.1.1)', () => {
  beforeAll(() => {
    installIntersectionObserverStub();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it.each([
    ['en', 'en'],
    ['ko', 'ko'],
    ['cn', 'zh-CN'],
    ['ja', 'ja'],
  ])('tags the page root for the %s selection as %s', (saved, tag) => {
    localStorage.setItem('smartQuoteLanguage', saved);
    const { container } = render(
      <LanguageProvider>
        <UserGuidePage />
      </LanguageProvider>,
    );
    expect(container.firstElementChild).toHaveAttribute('lang', tag);
  });
});
