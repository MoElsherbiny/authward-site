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
          className="no-prose group rounded-lg border border-line bg-panel p-4 transition-colors hover:border-fg/25"
        >
          <span className="flex items-center justify-between font-medium">
            {card.title}
            <Icon name="arrow" className="h-4 w-4 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-fg" />
          </span>
          <span className="mt-1 block text-sm text-muted">{card.text}</span>
        </Link>
      ))}
    </div>
  );
}
