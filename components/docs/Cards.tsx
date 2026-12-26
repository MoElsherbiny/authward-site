import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

type Card = { title: string; href: string; text: string };

export function Cards({ items }: { items: Card[] }) {
  return (
    <div className="my-6 grid gap-3 sm:grid-cols-2">
      {items.map((card) => (
        <Link
          key={card.href}
          href={card.href}
          className="no-prose group block rounded-lg border border-line bg-ink p-5 transition-colors hover:border-fg/40 hover:bg-panel"
        >
          <span className="flex items-center justify-between gap-3 font-semibold text-fg">
            {card.title}
            <Icon name="arrow" className="h-4 w-4 shrink-0 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-fg rtl:-scale-x-100" />
          </span>
          <span className="mt-1.5 block text-[15px] leading-6 text-muted">{card.text}</span>
        </Link>
      ))}
    </div>
  );
}
