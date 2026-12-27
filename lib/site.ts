/** The version of the `@authward/*` packages on npm. Change it with every release. */
const version = "1.0.1";
const github = "https://github.com/MoElsherbiny/Authward";

export const site = {
  name: "Authward",
  tagline: "Security-first authentication for TypeScript, on any backend.",
  description:
    "Authward is a framework-agnostic TypeScript auth library with risk-based two-step login, trusted devices and adapters for Postgres, Cloudflare D1, Supabase, Drizzle and Prisma.",
  url: "https://authward.buildwithsherbo.com",
  github,
  version,
  releaseNotes: `${github}/releases/tag/v${version}`,
  npm: "https://www.npmjs.com/org/authward",
  siteRepo: "https://github.com/MoElsherbiny/authward-site",
  securityEmail: "contact@buildwithsherbo.com",
  author: "Mohamed Elsherbiny",
};

export type NavLink = { title: string; href: string };

export const mainNav: NavLink[] = [
  { title: "Docs", href: "/docs" },
  { title: "Plugins", href: "/docs/plugins" },
  { title: "API", href: "/docs/reference/api/core" },
  { title: "Demo", href: "/demo" },
];
