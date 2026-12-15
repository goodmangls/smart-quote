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
---

Body in GitHub-flavoured Markdown. Start headings at `##`; the title is the page's `h1`.
```

- `category`: `newsletter`, `ocean`, `air` or `market`.
- `date`: `YYYY-MM-DD`. `slug`: becomes `/resources/<slug>` and must be unique.
- A missing or malformed field fails `npm run build` and the tests, with the file name.
- Raw HTML in the body is shown as text, not rendered.
