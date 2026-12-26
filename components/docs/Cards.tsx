import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

type Card = { title: string; href: string; text: string };

export function Cards({ items }: { items: Card[] }) {
  return (
    <div className="my-6 border-b border-line">
      {items.map((card) => (
        <Link
          key={card.href}
          href={card.href}
          className="no-prose group grid gap-x-6 border-t border-line py-4 transition-colors hover:border-zero sm:grid-cols-[13rem_1fr_auto] sm:items-baseline"
        >
          <span className="text-lg font-semibold transition-colors group-hover:text-zero">{card.title}</span>
          <span className="block text-muted">{card.text}</span>
          <Icon name="arrow" className="h-4 w-4 self-center text-subtle transition-transform group-hover:translate-x-1 group-hover:text-zero max-sm:hidden rtl:-scale-x-100" />
        </Link>
      ))}
    </div>
  );
}
