import { Button } from "@/components/ui/Button";
import { HeroMark } from "@/components/landing/HeroMark";

export default function NotFound() {
  return (
    <div className="relative flex min-h-[60vh] flex-col items-center justify-center px-6 py-24 text-center">
      <div aria-hidden className="grid-bg absolute inset-0" />
      <div className="relative flex flex-col items-center">
        <HeroMark />
        <p className="mt-8 text-xs uppercase tracking-[0.2em] text-subtle">404</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">This page is not here</h1>
        <p className="mt-3 max-w-md text-muted">The link may be old, or the page may have moved.</p>
        <div className="mt-8 flex gap-3">
          <Button href="/">Go home</Button>
          <Button href="/docs" variant="ghost">Open the docs</Button>
        </div>
      </div>
    </div>
  );
}
