import { Sidebar, type SidebarSection } from "@/components/docs/Sidebar";
import type { IconName } from "@/components/ui/icons";
import { docHref, docSections } from "@/lib/docs/registry";

const sections: SidebarSection[] = docSections.map((s) => ({
  title: s.title,
  icon: s.icon as IconName,
  links: s.pages.map((p) => ({ title: p.title, href: docHref(p) })),
}));

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex max-w-7xl">
      <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-64 shrink-0 overflow-y-auto border-r border-line px-4 py-8 lg:block">
        <Sidebar sections={sections} />
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
