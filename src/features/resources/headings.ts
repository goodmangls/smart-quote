/** Anchor of a section heading: its words joined by hyphens. Korean is kept. */
export function headingId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '');
}

/** The `##` headings of an article, for its table of contents. */
export function sectionHeadings(body: string): { id: string; text: string }[] {
  return [...body.matchAll(/^## +(.+)$/gm)].map(([, raw]) => {
    const text = raw.replace(/[*_`]/g, '').trim();
    return { id: headingId(text), text };
  });
}
