import { buttonClass } from "@/components/ui/buttonStyles";

export function BlockedStep({ reason, onRestart }: { reason: string; onRestart: () => void }) {
  return (
    <div className="mx-auto max-w-sm">
      <span aria-hidden className="heading block text-8xl text-one">1</span>
      <h2 className="mt-6 heading text-3xl sm:text-4xl">We stopped this sign-in</h2>
      <p className="mt-3 text-muted">{reason}</p>
      <p className="mt-4 rounded-md border border-line bg-ink px-3 py-2 text-start text-sm text-muted">
        In a real app you can email the account owner from the sign-in.blocked event, and the attempt stays in the audit log.
      </p>
      <button type="button" onClick={onRestart} className={buttonClass("ghost", "md", "mt-6")}>
        Start over
      </button>
    </div>
  );
}
