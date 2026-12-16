import { readdirSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import { FixedLanguage } from '@/contexts/LanguageContext';
import { MarkdownBody } from '../components/MarkdownBody';
import { PHOTO_CREDITS } from '../photoCredits';

describe('photo credits', () => {
  it('covers exactly the photos that ship with the site', () => {
    const photos = readdirSync('public/photos').map((f) => f.replace(/-\d+\.webp$/, ''));
    expect(Object.keys(PHOTO_CREDITS).sort()).toEqual([...new Set(photos)].sort());
  });

  it('is plain text when the photo itself is a link', () => {
    const { container } = render(
      <FixedLanguage language='en'>
        <MarkdownBody>{'[![truck](/photos/truck-yard-1440.webp)](/signup)'}</MarkdownBody>
      </FixedLanguage>,
    );
    expect(container).toHaveTextContent('Photo: Marcin Jozwiak / Unsplash');
    expect(screen.getByRole('link')).toHaveAttribute('href', '/signup');
  });

  it.each([
    ['ko', '사진: Marcin Jozwiak / Unsplash'],
    ['en', 'Photo: Marcin Jozwiak / Unsplash'],
  ] as const)('is shown under the photo (%s)', (language, text) => {
    const { container } = render(
      <FixedLanguage language={language}>
        <MarkdownBody>{'![truck](/photos/truck-yard-1440.webp)'}</MarkdownBody>
      </FixedLanguage>,
    );
    expect(container).toHaveTextContent(text);
    expect(screen.getByRole('link')).toHaveAttribute(
      'href',
      'https://unsplash.com/photos/kGoPcmpPT7c',
    );
  });
});
