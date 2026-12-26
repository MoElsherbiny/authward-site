import { Logo } from "./Logo";
import { NavLinks } from "./NavLinks";
import { ThemeToggle } from "./ThemeToggle";
import { MobileMenu } from "./MobileMenu";
import { SearchDialog } from "@/components/search/SearchDialog";
import { Button } from "@/components/ui/Button";
import { iconButton } from "@/components/ui/buttonStyles";
import { Icon } from "@/components/ui/Icon";
import { docHref, docSections } from "@/lib/docs/registry";
import { featuredSearchItems } from "@/lib/search-index";
import { mainNav, site } from "@/lib/site";

const mobileGroups = docSections.map((s) => ({
  title: s.title,
  links: s.pages.map((p) => ({ title: p.title, href: docHref(p) })),
}));

const initialSearchItems = featuredSearchItems();

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-ink">
      <div className="shell flex h-16 items-center gap-2 sm:gap-8">
        <div className="flex items-center gap-2.5">
          <Logo />
          <a
            href={site.releaseNotes}
            target="_blank"
            rel="noreferrer"
            aria-label={`Version ${site.version}, release notes`}
            className="inline-flex min-h-10 items-center font-mono text-[13px] text-subtle transition-colors hover:text-fg"
          >
            v{site.version}
          </a>
        </div>
        <nav aria-label="Main">
          <NavLinks links={mainNav} />
        </nav>
        <div className="max-lg:-me-3 ms-auto flex items-center">
          <SearchDialog initialItems={initialSearchItems} />
          <a href={site.github} target="_blank" rel="noreferrer" aria-label="Authward on GitHub" className={`${iconButton} max-sm:hidden`}>
            <Icon name="github" />
          </a>
          <ThemeToggle />
          <div className="ms-2 max-lg:hidden"><Button href="/docs/installation" size="sm">Get started</Button></div>
          <MobileMenu links={mainNav} groups={mobileGroups} />
        </div>
      </div>
    </header>
  );
}
