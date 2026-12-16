import type { GlossaryEntry } from './glossary';
import type { ResourceLanguage } from './language';

/** The parts of a Markdown syntax tree node that are used here. */
interface Node {
  type: string;
  value?: string;
  children?: Node[];
  data?: { hName: string; hProperties: Record<string, string> };
}

// A button inside a link is invalid, and headings also feed the table of contents.
const SKIPPED = new Set(['heading', 'link', 'linkReference']);

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

const sameKind = (a = '', b = '') => [/[a-z]/i, /\d/].some((kind) => kind.test(a) && kind.test(b));

/** False inside a longer word or number: "LCL" in "LCLX", "40HQ" in "140HQ".
 *  Korean particles and units may touch a term ("1,000TEU급"). Checked here
 *  because older Safari cannot parse a lookbehind. */
const standsAlone = (text: string, start: number, end: number) =>
  !sameKind(text[start - 1], text[start]) && !sameKind(text[end - 1], text[end]);

/** Turns the first use of each glossary term into a button, and adds the
 *  explanations it opens to the end of the article, in the same order. */
export function remarkGlossary(entries: GlossaryEntry[], language: ResourceLanguage) {
  const idOf = new Map(
    entries.flatMap(({ id, [language]: { match } }) => match.map((word) => [word, id] as const)),
  );
  // Longest first, so "blank sailing" is not taken for "sailing".
  const words = [...idOf.keys()].sort((a, b) => b.length - a.length).map(escapeRegExp);

  return (tree: Node) => {
    if (words.length === 0) return;
    const found = new Set<string>();

    const split = (value: string): Node[] => {
      const nodes: Node[] = [];
      const pattern = new RegExp(words.join('|'), 'g');
      let rest = 0;
      for (let hit = pattern.exec(value); hit; hit = pattern.exec(value)) {
        const id = idOf.get(hit[0])!;
        if (!standsAlone(value, hit.index, pattern.lastIndex)) {
          pattern.lastIndex = hit.index + 1;
          continue;
        }
        if (found.has(id)) continue;
        found.add(id);
        nodes.push(
          { type: 'text', value: value.slice(rest, hit.index) },
          {
            type: 'glossaryTerm',
            data: { hName: 'button', hProperties: { value: id } },
            children: [{ type: 'text', value: hit[0] }],
          },
        );
        rest = pattern.lastIndex;
      }
      return [...nodes, { type: 'text', value: value.slice(rest) }];
    };

    const visit = (node: Node) => {
      if (!node.children || SKIPPED.has(node.type)) return;
      node.children = node.children.flatMap((child) => {
        if (child.type === 'text') return split(child.value ?? '');
        visit(child);
        return [child];
      });
    };

    visit(tree);
    tree.children?.push(
      ...[...found].map((id) => ({
        type: 'glossaryEntry',
        data: { hName: 'aside', hProperties: { id } },
        children: [],
      })),
    );
  };
}
