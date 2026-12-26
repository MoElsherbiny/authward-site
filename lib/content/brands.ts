/**
 * The moving cards under the hero. `icon` is a symbol in public/brands.svg.
 * `color` is the brand's own; without it the logo takes the text colour, because the brand's mark is black or white.
 * `darkOnly` keeps a pale colour off the light theme, where it would not show.
 */
export type Brand = { name: string; icon: string; href: string; color?: string; darkOnly?: true };

export const brandRows: readonly (readonly Brand[])[] = [
  [
    { name: "Next.js", icon: "nextjs", href: "/docs/integrations/nextjs" },
    { name: "Hono", icon: "hono", href: "/docs/integrations/hono", color: "#e36002" },
    { name: "NestJS", icon: "nestjs", href: "/docs/integrations/nestjs", color: "#e0234e" },
    { name: "Express", icon: "express", href: "/docs/integrations/node" },
    { name: "SvelteKit", icon: "svelte", href: "/docs/integrations/sveltekit", color: "#ff3e00" },
    { name: "Fastify", icon: "fastify", href: "/docs/integrations/fastify" },
    { name: "Nuxt", icon: "nuxt", href: "/docs/integrations/nuxt", color: "#00dc82" },
    { name: "Astro", icon: "astro", href: "/docs/integrations/astro", color: "#bc52ee" },
    { name: "Koa", icon: "koa", href: "/docs/integrations/koa" },
    { name: "AdonisJS", icon: "adonisjs", href: "/docs/integrations/adonisjs", color: "#5a45ff" },
    { name: "React Router", icon: "reactrouter", href: "/docs/integrations/react-router", color: "#ca4245" },
  ],
  [
    { name: "Cloudflare Workers", icon: "workers", href: "/docs/integrations/cloudflare-workers", color: "#f38020" },
    { name: "Drizzle", icon: "drizzle", href: "/docs/adapters/drizzle-postgres", color: "#c5f74f", darkOnly: true },
    { name: "Prisma", icon: "prisma", href: "/docs/adapters/prisma" },
    { name: "Supabase", icon: "supabase", href: "/docs/adapters/supabase", color: "#3fcf8e" },
    { name: "PostgreSQL", icon: "postgresql", href: "/docs/adapters", color: "#4169e1" },
    { name: "MongoDB", icon: "mongodb", href: "/docs/adapters/mongodb", color: "#47a248" },
    { name: "Cloudflare D1", icon: "cloudflare", href: "/docs/adapters/cloudflare-d1", color: "#f38020" },
    { name: "Node.js", icon: "nodejs", href: "/docs/integrations/runtimes", color: "#5fa04e" },
    { name: "TanStack Start", icon: "tanstack", href: "/docs/integrations/tanstack-start" },
    { name: "Angular", icon: "angular", href: "/docs/integrations/angular" },
    { name: "Expo", icon: "expo", href: "/docs/integrations/expo" },
  ],
];
