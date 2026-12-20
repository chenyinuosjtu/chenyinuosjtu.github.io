# Repository guidance

- For any editorial illustration, use [the doodle standard](docs/illustration-standard.md) and keep the site's existing visual language.
- Keep public recommendations separate from browser-local bookmarks and reading history. Do not change the saved-reading storage schema for a public card or illustration.
- Maintain both languages for visitor-facing pages and interface text. Keep established URLs valid and each page's language link pointed at the equivalent page. English writing lives at `/` and `/posts/`; Chinese writing at `/zh/` and `/zh/posts/`; Saved Reading at `/saved/` (Chinese) and `/en/saved/` (English).
- Preserve visitor-entered titles, notes and bookmarks as entered. Both Saved Reading locales share the existing same-origin storage key.

## Editorial layout and publishing

- Take layout cues from [Anthropic's editorial/news pages](https://www.anthropic.com/news): align masthead, headings and content to one reading grid; keep whitespace between sections larger than spacing within a section. Keep the site's own type and artwork; use Anthropic only as a layout and palette reference, not for branding.
- Use the fluid rails and spacing tokens in `editorial.css` for both languages. Keep a narrower measure for article prose. On phones use one column for reading cards, keep headers and links readable, and check for horizontal overflow and oversized empty gaps.
- Use the no-text doodle look for covers and editorial illustrations: one recognizable photographic object, one simple action by tiny rough black-line figures, restrained color and room around the subject. Avoid unrelated stock-image styles, text baked into images, or brand marks. For 雨夹雪 (mizore.blog), use the site’s matching umbrella doodle rather than the unrelated cover. See [the illustration standard](docs/illustration-standard.md).
- Keep public recommendations visually distinct from personal bookmarks; publishing a recommendation means the original link, attribution and a short original note, not reposting the full article. Do not turn personal bookmarks into public entries. Keep the existing browser-local collection, notes and reading state shared across languages.
- When changing visible copy or interaction, keep the Chinese and English routes in parity, preserve old URLs and in-page anchors, and keep the language switch pointed at the corresponding page. Before publishing, check desktop and phone widths and verify affected pages on GitHub Pages.


## Audience-first information architecture

- The public homepage serves a first-time visitor. Keep three clear main destinations: 文章 / Essays (\`#writing\`), 推荐阅读 / Reading Picks (\`/reading/\`, \`/en/reading/\`), and 关于 / About (\`#about\`). Point newcomers at one useful place to start. Add a top-level category only when there is enough published material and a distinct reader need.
- The public recommendations are curated links by other people with attribution and a brief reason to read. No bookmark import, personal queue, or browser-local data on this page. Do not call it daily unless there is a real publishing cadence.
- The bookmark rereader is an optional, separately linked browser-local tool. Keep \`/saved/\` and \`/en/saved/\`, bookmarks and their anchors working. Preserve links to previous public cards when moving them. Keep drafts, private notes, and author workflow out of public navigation.

## Color and theme

- Follow the quiet editorial color balance of [Anthropic's site](https://www.anthropic.com/): warm ivory paper and near-black ink in Light; warm charcoal and soft ivory in Dark. Use one restrained terracotta accent, with warmer neutral borders and surfaces; let the doodles provide the other colors. Do not copy logos, marks, or product branding.
- Use \`palette.css\` for all page colors, including articles, the public reading list, and the bookmark tool. Keep both themes readable (at least 4.5:1 for normal text); use a neutral mat to keep dark ink artwork legible in both modes.
- Default to the OS preference when no explicit choice exists, then keep the reader's Light/Dark choice across all pages and languages on the same origin. Keep the theme toggle accessible on every page and test both themes, navigation and reload.

## Article comments

- Add a public comments section at the end of each original article. Link both languages to the same GitHub Discussions thread, with links back to both versions. Do not create threads for private drafts, the bookmarks tool, or external reading picks by default.
- Clarify that reading a thread is public and posting requires GitHub sign-in. Keep comment links usable without JavaScript, supported in both site themes, and easy to find on mobile. Do not install third-party comment apps or add tracking code without the owner's approval.
