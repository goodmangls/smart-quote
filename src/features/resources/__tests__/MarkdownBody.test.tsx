import { render as renderPlain, screen } from '@testing-library/react';
import { FixedLanguage } from '@/contexts/LanguageContext';
import { MarkdownBody } from '../components/MarkdownBody';
import { sectionHeadings } from '../headings';
import { RESOURCES } from '../resources';

const render = (body: React.ReactElement) =>
  renderPlain(<FixedLanguage language='ko'>{body}</FixedLanguage>);

describe('MarkdownBody', () => {
  it('renders tables inside their own scroll area', () => {
    render(<MarkdownBody>{'| 지표 | 수치 |\n|---|---|\n| KCCI | 4,256 |'}</MarkdownBody>);
    expect(screen.getByRole('columnheader', { name: '지표' })).toBeInTheDocument();
    expect(screen.getByRole('table').parentElement).toHaveClass('overflow-x-auto');
  });

  // GFM strikes out text between two single tildes by default.
  it('leaves Korean ranges written with ~ alone', () => {
    const text = '12월 14일~17일 휴무, 20일~22일 정상 운항';
    const { container } = render(<MarkdownBody>{text}</MarkdownBody>);
    expect(container.querySelector('del')).toBeNull();
    expect(container).toHaveTextContent(text);
  });

  it('anchors linked and repeated headings where the table of contents points', () => {
    const body = '## [Freight](https://example.com)\n\n## Freight\n\n## 항공 **화물**';
    const { container } = render(<MarkdownBody>{body}</MarkdownBody>);
    const ids = [...container.querySelectorAll('h2')].map(({ id }) => id);
    expect(ids).toEqual(['section-freight', 'section-freight-2', 'section-항공-화물']);
    expect(sectionHeadings(body).map(({ id }) => id)).toEqual(ids);
  });

  it('opens external links in a new tab and internal links in place', () => {
    render(<MarkdownBody>{'[출처](https://example.com) [견적](/signup)'}</MarkdownBody>);
    expect(screen.getByRole('link', { name: '출처' })).toHaveAttribute(
      'rel',
      'noopener noreferrer',
    );
    expect(screen.getByRole('link', { name: '견적' })).not.toHaveAttribute('target');
  });

  it('keeps the first number of a list that continues an earlier one', () => {
    render(<MarkdownBody>{'4. 넷째\n5. 다섯째'}</MarkdownBody>);
    expect(screen.getByRole('list')).toHaveAttribute('start', '4');
  });

  it('offers both sizes of a site photo and reserves its space', () => {
    render(<MarkdownBody>{'![항만](/photos/port-1440.webp)'}</MarkdownBody>);
    const photo = screen.getByRole('img', { name: '항만' });
    expect(photo).toHaveAttribute(
      'srcset',
      '/photos/port-880.webp 880w, /photos/port-1440.webp 1440w',
    );
    expect(photo).toHaveAttribute('width', '1440');
    expect(photo).toHaveAttribute('loading', 'lazy');
  });

  it('shows other images without guessing their size', () => {
    render(<MarkdownBody>{'![표](https://example.com/a.png)'}</MarkdownBody>);
    expect(screen.getByRole('img', { name: '표' })).not.toHaveAttribute('srcset');
    expect(screen.getByRole('img', { name: '표' })).not.toHaveAttribute('width');
  });

  it('does not render raw HTML or script links', () => {
    const { container } = render(
      <MarkdownBody>{'<img src=x onerror=alert(1)>\n\n[x](javascript:alert(1))'}</MarkdownBody>,
    );
    expect(container.querySelector('img')).toBeNull();
    expect(container.innerHTML).not.toContain('javascript:');
  });

  // Korean particles right after `**` can stop emphasis from closing, which
  // leaves literal asterisks on the page.
  it.each([...RESOURCES.ko, ...RESOURCES.en].map((r) => [r.slug, r.body]))(
    '%s leaves no Markdown syntax',
    (_, body) => {
      const { container } = render(<MarkdownBody>{body}</MarkdownBody>);
      expect(container.textContent).not.toMatch(/\*\*|\|---|\]\(|^#+ /m);
    },
  );
});
