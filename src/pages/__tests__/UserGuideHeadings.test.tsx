import { render } from '@testing-library/react';
import { installIntersectionObserverStub } from '@/test/intersectionObserverStub';
import { LanguageProvider } from '@/contexts/LanguageContext';
import UserGuidePage from '../UserGuidePage';

vi.mock('@/components/layout/Header', () => ({ Header: () => null }));
vi.mock('@/components/layout/Footer', () => ({ Footer: () => null }));
vi.mock('@/components/ui/InteractiveDotGrid', () => ({ InteractiveDotGrid: () => null }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: null }) }));

describe('UserGuidePage heading outline', () => {
  beforeAll(() => {
    installIntersectionObserverStub();
  });

  it('never skips a heading level (WCAG 1.3.1)', () => {
    const { container } = render(
      <LanguageProvider>
        <UserGuidePage />
      </LanguageProvider>,
    );
    const levels = Array.from(container.querySelectorAll('h1, h2, h3, h4, h5, h6')).map((h) =>
      Number(h.tagName[1]),
    );
    expect(levels[0]).toBe(1);
    levels.slice(1).forEach((level, i) => {
      expect(level - levels[i]).toBeLessThanOrEqual(1);
    });
  });
});
