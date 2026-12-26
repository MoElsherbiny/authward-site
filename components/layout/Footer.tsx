import Link from "next/link";
import { LogoMark } from "./Logo";
import { site } from "@/lib/site";

const columns = [
  { title: "Docs", links: [["Introduction", "/docs"], ["Installation", "/docs/installation"], ["Basic usage", "/docs/basic-usage"], ["Adapters", "/docs/adapters"]] },
  { title: "Product", links: [["Plugins", "/docs/plugins"], ["API reference", "/docs/reference/api/core"], ["Demo", "/demo"], ["Why Authward", "/docs/comparison"]] },
  { title: "Integrations", links: [["Next.js", "/docs/integrations/nextjs"], ["Cloudflare Workers", "/docs/integrations/cloudflare-workers"], ["Hono", "/docs/integrations/hono"], ["Node.js", "/docs/integrations/node"]] },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <div className="flex items-center gap-2 text-sm"><LogoMark /> {site.name.toUpperCase()}.</div>
          <p className="mt-3 max-w-xs text-sm leading-6 text-muted">{site.tagline}</p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <p className="text-[11px] uppercase tracking-wider text-subtle">{col.title}</p>
            <ul className="mt-3 space-y-2 text-sm">
              {col.links.map(([label, href]) => (
                <li key={href}><Link href={href} className="text-muted hover:text-fg">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-7xl px-6 py-6 text-[11px] text-subtle">
          {site.name} is open-source authentication for TypeScript. Built by {site.author} in Cairo.
        </p>
      </div>
    </footer>
  );
}
