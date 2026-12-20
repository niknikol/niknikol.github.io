# Analytic Continuations — publishing workflow

This is a public repository. Never commit, upload, or open a pull request containing unpublished research or private drafts, even if the site does not link to them. Keep drafts in a separate private local folder or private workspace. Git history may retain deleted content.

After checking that all underlying research is publicly accessible, and after the author approves the finished article, add an entry to `blog/published.json` (a JSON array). Fields:

- `slug`: stable lowercase hyphenated identifier; do not change after publication.
- `title`, `summary`, `date` (YYYY-MM-DD), `status` ("published"), `approved` (true).
- `categories`: one or more of Mathematics, Research Notes, History, Academia, Quantitative Finance, Miscellanea.
- `audience`: General audience, Mathematical audience, or Specialist audience.
- `series`: optional string shared by related or companion articles.
- `html`: trusted HTML fragment, with headings starting at h2, paragraphs, figures with alt text and captions, and footnotes via linked anchors. MathJax supports \\( ... \\) and \\[ ... \\], AMS environments and equation labels. In JSON escape backslashes.
- `sources`: array of objects with title and url; required nonempty for Mathematics and Research Notes. Include the publicly available paper/preprint and any other relevant references. Approval flags are workflow guards, not proof of public availability.

Run `node blog/build.cjs` from the repository root using Node.js 18 or newer. Commit the approved content, generated article pages, index, feeds, and public assets together. Inspect the generated pages locally before pushing (e.g. `python3 -m http.server 8000`, then visit http://localhost:8000/blog.html). Related posts and reading times are generated automatically; RSS and Atom contain summaries. The HTML pages work without JavaScript except filtering and MathJax rendering.

Article paths: /blog/<slug>/index.html. Keep private drafts and notes entirely outside this repository. Removing a page cannot undo public disclosure.
