# Resources content

One Markdown file in `content/resources/` is one article. Adding the file is the whole job:
the list, the article page, the static HTML and `sitemap.xml` all read this folder.

```markdown
---
title: "Article title"
slug: lowercase-with-hyphens
date: 2026-12-15
category: newsletter
summary: "One or two sentences. Used as the meta description and the share text."
cover: /photos/port-1440.webp
coverAlt: "What the photo shows"
---

Body in GitHub-flavoured Markdown. Start headings at `##`; the title is the page's `h1`.
```

- `category`: `newsletter`, `ocean`, `air` or `market`.
- `date`: `YYYY-MM-DD`. `slug`: becomes `/resources/<slug>` and must be unique.
- `cover` and `coverAlt` (optional, together): photo under the title and on the list card.
- Photos go in `public/photos/` as 16:9 WebP in two sizes, `<name>-1440.webp` (1440×810) and
  `<name>-880.webp` (880×495). In the body write `![What it shows](/photos/<name>-1440.webp)`;
  the small size is picked automatically. Avoid photos with readable carrier logos.
- A missing or malformed field fails `npm run build` and the tests, with the file name.
- Raw HTML in the body is shown as text, not rendered.

## Languages

Articles are in Korean (`content/resources/*.md`, shown at `/resources`) and English
(`content/resources/en/*.md`, shown at `/resources/en`). To translate an article, add a file with
the same `slug`, `date`, `category` and photos to `en/`. The language link in the header then opens
it, and search engines are told the two pages belong together. A Korean article without a
translation is fine: it is simply missing from the English list. End the English text with a
`## Sources` section, as the Korean one ends with `## 출처`. Interface text for both languages is in
`src/features/resources/text.ts`.

## Glossary

Readers can click a term for a short explanation. The terms are in
`src/features/resources/glossary.ts`, in both languages. Add an entry there and the first use in
every article becomes clickable; article files need no markup. Headings and links are left alone.
`match` lists every spelling to look for. Do not add everyday words, which would match by accident.

### Planned: glossary page

Build it when `glossary.ts` reaches 30 terms. Whoever adds the 30th term starts this work.

- Pages: `/resources/glossary` and `/resources/en/glossary`, both reading `glossary.ts`, so each
  explanation is written once. Reserve the slug `glossary` in `parseResource.ts`, as `en` is.
- Groups: freight indices, units and cargo, rates and charges, sailings and booking. This needs a
  new `group` field on each entry. Add a search box and an anchor per term.
- The panel in an article gets a link to the term on the page.
- Prerender both pages and add them to `sitemap.xml`, the header menu and the language link.

## Photo sources

Originals are in Dropbox `Unsplash_Logistics/` as `<photographer>-<id>-unsplash.jpg`, downloaded
under the company's Unsplash+ subscription. Add every new photo to
`src/features/resources/photoCredits.ts`: the article page shows the photographer and a link under
the photo, and a test fails if a photo has no credit.
