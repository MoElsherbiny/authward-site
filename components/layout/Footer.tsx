import Link from "next/link";
import { site } from "@/lib/site";

const columns = [
  { title: "Docs", links: [["Introduction", "/docs"], ["Installation", "/docs/installation"], ["Basic usage", "/docs/basic-usage"], ["Adapters", "/docs/adapters"]] },
  { title: "Product", links: [["Plugins", "/docs/plugins"], ["API reference", "/docs/reference/api/core"], ["Demo", "/demo"], ["Why Authward", "/docs/comparison"]] },
  { title: "Integrations", links: [["Next.js", "/docs/integrations/nextjs"], ["Cloudflare Workers", "/docs/integrations/cloudflare-workers"], ["Hono", "/docs/integrations/hono"], ["Node.js", "/docs/integrations/node"]] },
] as const;

export function Footer() {
  return (
    <footer className="relative z-10 overflow-clip border-t border-line bg-ink">
      <div className="shell grid grid-cols-2 gap-x-6 gap-y-10 py-14 md:grid-cols-12">
        <p className="col-span-2 max-w-xs text-pretty leading-7 text-muted md:col-span-5">{site.tagline}</p>
        {columns.map((col, i) => (
          <div key={col.title} className={i === 2 ? "md:col-span-3" : "md:col-span-2"}>
            <p className="text-sm font-semibold">{col.title}</p>
            <ul className="mt-3">
              {col.links.map(([label, href]) => (
                <li key={href}><Link href={href} className="inline-flex min-h-9 items-center text-[15px] text-muted transition-colors hover:text-zero">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {/* The name at full width, cut by the end of the page. */}
      <p aria-hidden className="pixel mb-[-0.2em] whitespace-nowrap text-center text-[19.5vw] leading-[0.9]! tracking-[-0.05em]! text-raised">
        {site.name}
      </p>
      <div className="relative border-t border-line bg-ink">
        <p className="shell py-5 text-sm text-subtle">
          {site.name} is open-source authentication for TypeScript. Built by {site.author} in Cairo.
        </p>
      </div>
    </footer>
  );
}
