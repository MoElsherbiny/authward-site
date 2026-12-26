"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavLink } from "@/lib/site";

function isActive(href: string, pathname: string): boolean {
  if (href === "/docs") {
    if (pathname === "/docs") return true;
    return (
      pathname.startsWith("/docs/") &&
      !pathname.startsWith("/docs/plugins") &&
      !pathname.startsWith("/docs/reference") &&
      !pathname.startsWith("/docs/api")
    );
  }
  if (href.startsWith("/docs/reference") || href.startsWith("/docs/api")) {
    return pathname.startsWith("/docs/reference") || pathname.startsWith("/docs/api");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function NavLinks({ links }: { links: NavLink[] }) {
  const pathname = usePathname();
  return (
    <ul className="hidden items-center gap-3 lg:flex">
      {links.map((link) => {
        const current = isActive(link.href, pathname);
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={current ? "page" : undefined}
              className="flex h-16 items-center px-1.5 text-[15px] text-muted transition-colors hover:text-fg aria-[current=page]:text-fg aria-[current=page]:shadow-[inset_0_-3px_0_var(--zero)]"
            >
              {link.title}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
