import { site } from "@/lib/site";
import type { DocPage } from "../types";

const file = (name: string) => `${site.github}/blob/main/${name}`;

export const contributing: DocPage = {
  slug: "contributing",
  title: "Contributing",
  description: "How to report a bug, ask a question, improve these docs or send code.",
  blocks: [
    { type: "p", text: "You don't need to know the whole codebase to help. A clear bug report, a fixed sentence or an answer to someone's question is as welcome as code." },
    { type: "h2", text: "Pick a way to help" },
    {
      type: "table",
      head: ["You want to", "Go to"],
      rows: [
        ["Report a bug", `[Issues](${site.github}/issues), with the bug report form`],
        ["Report a security problem", `Never in public. Follow [SECURITY.md](${file("SECURITY.md")})`],
        ["Ask a question or share an idea", `[Discussions](${site.github}/discussions), in Q&A or Ideas`],
        ["Fix or improve the docs", "A pull request. Typos need no issue first. See [below](/docs/contributing#improve-the-docs)"],
        ["Send code", `[CONTRIBUTING.md](${file("CONTRIBUTING.md")}), then a pull request`],
        ["See what is planned", `[ROADMAP.md](${file("ROADMAP.md")})`],
      ],
    },
    { type: "h2", text: "Report a bug" },
    { type: "p", text: "A good report lets someone else see the bug on their machine. Search the open issues first, then include:" },
    {
      type: "list",
      items: [
        "The package and version, your runtime, framework and database.",
        "The smallest code that shows the problem.",
        "What you expected and what happened, with the error `code`.",
      ],
    },
    { type: "callout", tone: "warn", text: `Never paste secrets, tokens, cookies or real people's data. If the bug could let someone into an account, it is a security problem: email ${site.securityEmail} instead of opening an issue.` },
    { type: "h2", text: "Improve the docs" },
    { type: "p", text: `If a page confused you, it will confuse the next person too. Say which page it was and what you were trying to do, or send the fix. The pages of this site are in their own repository, [authward-site](${site.siteRepo}), under \`lib/docs/pages\`. Pages under API reference are generated from comments in the library's source, so fix those there. The guide to [writing documentation](${file("docs/community/writing-docs.md")}) says how pages are built and written.` },
    { type: "h2", text: "Send code" },
    {
      type: "steps",
      items: [
        { title: "Talk first for anything big", text: "Open an issue or a discussion before you build a new feature or change an API. Small fixes can go straight to a pull request." },
        { title: "Set up the repository", text: "You need Node.js 22.18 or newer and pnpm 10.", code: { lang: "bash", code: `git clone ${site.github}.git\ncd Authward\npnpm install` } },
        { title: "Write the test first", text: "Add a test that fails, then make it pass. Security fixes always come with one." },
        { title: "Run every check", text: "It runs the linter, the tests, the build and the docs checks.", code: { lang: "bash", code: "pnpm check" } },
        { title: "Open the pull request", text: "Keep it to one change, and add a changeset with `pnpm changeset` when a published package changes." },
      ],
    },
    { type: "h2", text: "Build something of your own" },
    { type: "p", text: "Not everything has to live in this repository. A [plugin](/docs/plugins/build-a-plugin) or a [database adapter](/docs/adapters/custom) can be its own package, and uses the same public API as the built-in ones." },
    { type: "h2", text: "Be kind" },
    { type: "p", text: `Everyone taking part follows the [code of conduct](${file("CODE_OF_CONDUCT.md")}). For how versions and support work, see [Versioning and support](/docs/support).` },
  ],
};
