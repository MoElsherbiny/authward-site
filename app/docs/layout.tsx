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
    <div className="shell flex gap-10 lg:gap-14">
      <aside className="sticky top-16 -ms-3 hidden h-[calc(100svh-4rem)] w-60 shrink-0 overflow-y-auto overscroll-contain py-10 [scrollbar-gutter:stable] pe-4 lg:block">
        <Sidebar sections={sections} />
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
