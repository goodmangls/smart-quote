import Markdown, { type Options } from 'react-markdown';
import remarkGfm from 'remark-gfm';

export interface SectionHeading {
  id: string;
  text: string;
}

/** The parts of a Markdown syntax tree node that are read here. */
interface Node {
  type: string;
  depth?: number;
  value?: string;
  alt?: string | null;
  children?: Node[];
  data?: { hProperties?: Record<string, string> };
}

const plainText = (node: Node): string =>
  node.value ?? node.alt ?? (node.children ?? []).map(plainText).join('');

/** Anchor of a section heading: its words joined by hyphens. Korean is kept. The
 *  prefix keeps it apart from ids elsewhere on the page, such as `resource-menu`. */
function headingId(text: string): string {
  const id = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '');
  return id ? `section-${id}` : 'section';
}

/** Adds `-2`, `-3` … when an earlier heading has the same anchor. */
function uniqueId(id: string, used: Set<string>): string {
  let candidate = id;
  for (let count = 2; used.has(candidate); count += 1) candidate = `${id}-${count}`;
  return candidate;
}

/** Gives each `##` section heading its anchor, and reports it when asked. */
function remarkSectionIds(report?: (heading: SectionHeading) => void) {
  return (tree: Node) => {
    const used = new Set<string>();
    for (const node of tree.children ?? []) {
      if (node.type !== 'heading' || node.depth !== 2) continue;
      const text = plainText(node).trim();
      const id = uniqueId(headingId(text), used);
      used.add(id);
      node.data = { ...node.data, hProperties: { ...node.data?.hProperties, id } };
      report?.({ id, text });
    }
  };
}

/** How every article body is parsed. `singleTilde` is off because Korean ranges
 *  ("12월 14일~17일 … 20일~22일") would otherwise become strikethrough. */
export const remarkPlugins = (
  report?: (heading: SectionHeading) => void,
): NonNullable<Options['remarkPlugins']> => [
  [remarkGfm, { singleTilde: false }],
  [remarkSectionIds, report],
];

/** The `##` headings of an article, for its table of contents. Runs the same
 *  parser as the body (a plain function, no hooks), so the anchors always match. */
export function sectionHeadings(body: string): SectionHeading[] {
  const headings: SectionHeading[] = [];
  Markdown({ children: body, remarkPlugins: remarkPlugins((heading) => headings.push(heading)) });
  return headings;
}
