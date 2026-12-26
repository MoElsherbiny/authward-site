import Link from "next/link";
import { site } from "@/lib/site";

/** The Authward mark: a glowing diamond inside a square frame. */
export function LogoMark({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={`${className} drop-shadow-[0_0_8px_var(--glow)]`}>
      <rect x="2.5" y="2.5" width="27" height="27" rx="7" className="fill-none stroke-fg/30" strokeWidth="1.5" />
      <path d="M16 7.5 24.5 16 16 24.5 7.5 16Z" className="fill-none stroke-fg" strokeWidth="2" strokeLinejoin="round" />
      <path d="M16 12.5 19.5 16 16 19.5 12.5 16Z" className="fill-fg" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 text-sm font-medium tracking-tight">
      <LogoMark />
      <span>{site.name.toUpperCase()}.</span>
    </Link>
  );
}
