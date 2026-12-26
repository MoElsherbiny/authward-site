import Link from "next/link";
import { PauseButton } from "@/components/battle/PauseButton";
import { site } from "@/lib/site";
import { Logo } from "./Logo";

const columns = [
  { title: "Docs", links: [["Introduction", "/docs"], ["Installation", "/docs/installation"], ["Basic usage", "/docs/basic-usage"], ["Adapters", "/docs/adapters"]] },
  { title: "Product", links: [["Plugins", "/docs/plugins"], ["API reference", "/docs/reference/api/core"], ["Demo", "/demo"], ["Why Authward", "/docs/comparison"]] },
  { title: "Integrations", links: [["Next.js", "/docs/integrations/nextjs"], ["Cloudflare Workers", "/docs/integrations/cloudflare-workers"], ["Hono", "/docs/integrations/hono"], ["Node.js", "/docs/integrations/node"]] },
] as const;

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-line bg-ink">
      <div className="shell grid grid-cols-2 gap-x-6 gap-y-10 py-14 md:grid-cols-12">
        <div className="col-span-2 md:col-span-5">
          <Logo />
          <p className="mt-2 max-w-xs text-pretty text-[15px] leading-7 text-muted">{site.tagline}</p>
          <p className="mt-2 flex flex-wrap gap-x-5 text-[15px]">
            <a href={site.releaseNotes} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center text-muted transition-colors hover:text-fg">Release notes for {site.version}</a>
            <a href={site.npm} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center text-muted transition-colors hover:text-fg">Packages on npm</a>
          </p>
        </div>
        {columns.map((col, i) => (
          <div key={col.title} className={i === 2 ? "md:col-span-3" : "md:col-span-2"}>
            <p className="text-sm font-semibold">{col.title}</p>
            <ul className="mt-3">
              {col.links.map(([label, href]) => (
                <li key={href}><Link href={href} className="inline-flex min-h-9 items-center text-[15px] text-muted transition-colors hover:text-fg">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="shell flex items-center justify-between gap-4 py-3">
          <p className="text-sm text-subtle">{site.name} is open-source authentication for TypeScript. Built by {site.author} in Cairo.</p>
          <PauseButton />
        </div>
      </div>
    </footer>
  );
}
