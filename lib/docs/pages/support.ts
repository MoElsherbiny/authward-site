import type { DocPage } from "../types";

export const support: DocPage = {
  slug: "support",
  title: "Versioning and support",
  description: "How Authward versions its packages, how long each major line is supported and how deprecations work.",
  blocks: [
    { type: "p", text: "Authward follows semantic versioning. All `@authward/*` packages share one version number, so `@authward/core` and `@authward/next` at the same version always work together. Keep them on the same version in your `package.json`: `npx @authward/cli@latest upgrade` moves them all at once." },
    { type: "h2", text: "Supported versions" },
    {
      type: "table",
      head: ["Line", "Status", "Gets"],
      rows: [
        ["Latest major", "Active", "Features, fixes and security fixes"],
        ["Previous major", "Maintenance for 6 months after the next major", "Security fixes and critical fixes"],
        ["Older", "Unsupported", "Nothing"],
      ],
    },
    { type: "p", text: "Runtimes follow their own upstream support: the Node.js LTS lines that are still supported (22, 24 and 26 today), the current Bun and Deno, and Cloudflare Workers. A runtime line is dropped only in a major release, after its upstream end of life. See [Runtimes](/docs/integrations/runtimes)." },
    { type: "h2", text: "Breaking changes and deprecations" },
    {
      type: "list",
      items: [
        "A breaking change lands only in a major release, with a migration note in the changelog and on the docs page it touches.",
        "Before an API is removed, it is deprecated for at least one minor release. It keeps working, your editor shows it as deprecated with the replacement, and the changelog says so.",
        "A security fix may change behavior in a minor or patch release when the old behavior was unsafe. The changelog says what changed and why.",
      ],
    },
    { type: "h2", text: "Pre-releases" },
    { type: "p", text: "Alpha, beta and release-candidate builds go out on their own npm tags, never on `latest`. Install one on purpose, for example `npm install @authward/core@beta`, and pin the exact version." },
    { type: "h2", text: "Verify what you install" },
    { type: "p", text: "Packages are published from CI with npm provenance, which links the tarball on npm to the commit and workflow that built it. Check it with `npm audit signatures` in your project. Packages are ESM only and ship their own types." },
    { type: "h2", text: "Getting help" },
    {
      type: "list",
      items: [
        "Questions and ideas: GitHub Discussions, in the Q&A or Ideas category. [Contributing](/docs/contributing) has the links.",
        "Bugs: open an issue with the bug report form, with the package, version, runtime and the smallest code that shows the problem. Never paste secrets, tokens or cookies.",
        "Security problems: report them privately, never in a public issue. See [Security](/docs/concepts/security).",
      ],
    },
  ],
};
