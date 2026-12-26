# Contributing to the website

Thank you for helping. Most changes here are to the text of a docs page, and need no knowledge of the
library's code.

## Change a page

1. Fork this repository and create a branch.
2. Find the page in [`lib/docs/pages`](lib/docs/pages). Searching for a sentence from the page is the
   quickest way.
3. Edit the text. Each page is a list of blocks, such as `p` for a paragraph and `code` for a sample;
   [`lib/docs/types.ts`](lib/docs/types.ts) lists them all. Backticks, links and bold work as in
   Markdown.
4. Run `npm run dev` and look at the page.
5. Run `npm run typecheck`, `npm run check:lines` and `npm run build`. The build fails on a broken
   link, on a code sample that uses a name the library doesn't have, and on a misspelled word. Add
   a correct but unknown word to `cspell.json`.
6. Open a pull request that says what was wrong or missing.

To add a page, export it from a file in `lib/docs/pages` and list it in
[`lib/docs/registry.ts`](lib/docs/registry.ts).

## Good to know

- The pages under "API reference" are generated from the library. Fix the comment in the library's
  source instead.
- Follow the library's guide to
  [writing documentation](https://github.com/MoElsherbiny/Authward/blob/main/docs/community/writing-docs.md).
- Keep each code file under 250 lines (`npm run check:lines`), and check your change in the light
  and dark themes and on a narrow screen.
- The library's [code of conduct](https://github.com/MoElsherbiny/Authward/blob/main/CODE_OF_CONDUCT.md)
  applies here too.
- Report a security problem privately, as the library's
  [security policy](https://github.com/MoElsherbiny/Authward/blob/main/SECURITY.md) says.
