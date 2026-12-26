import { Logo } from "./Logo";
import { NavLinks } from "./NavLinks";
import { ThemeToggle } from "./ThemeToggle";
import { MobileMenu } from "./MobileMenu";
import { SearchDialog } from "@/components/search/SearchDialog";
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
    <header className="sticky top-0 z-30 border-b border-line bg-ink/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-6">
        <Logo />
        <nav aria-label="Main" className="ml-4 flex-1">
          <NavLinks links={mainNav} />
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <SearchDialog initialItems={initialSearchItems} />
          <a
            href={site.github}
            target="_blank"
            rel="noreferrer"
            aria-label="Authward on GitHub"
            className="hidden h-8 w-8 items-center justify-center rounded-md border border-line text-muted hover:text-fg sm:inline-flex"
          >
            <Icon name="github" />
          </a>
          <ThemeToggle />
          <MobileMenu links={mainNav} groups={mobileGroups} />
        </div>
      </div>
    </header>
  );
}
