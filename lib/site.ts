export const site = {
  name: "Authward",
  tagline: "Security-first authentication for TypeScript, on any backend.",
  description:
    "Authward is a framework-agnostic TypeScript auth library with risk-based two-step login, trusted devices and adapters for Postgres, Cloudflare D1, Supabase, Drizzle and Prisma.",
  url: "https://authward.buildwithsherbo.com",
  github: "https://github.com/MoElsherbiny/Authward",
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
