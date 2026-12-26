import { buttonClass } from "@/components/ui/buttonStyles";

export function BlockedStep({ reason, onRestart }: { reason: string; onRestart: () => void }) {
  return (
    <div className="mx-auto max-w-sm text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-red-500/40 bg-red-500/10 text-red-500">!</span>
      <h2 className="mt-6 text-xl font-semibold">We stopped this sign-in</h2>
      <p className="mt-2 text-sm text-muted">{reason}</p>
      <p className="mt-4 rounded-md border border-line bg-ink px-3 py-2 text-left text-xs text-muted">
        In a real app you can email the account owner from the sign-in.blocked event, and the attempt stays in the audit log.
      </p>
      <button type="button" onClick={onRestart} className={buttonClass("ghost", "md", "mt-6")}>
        Start over
      </button>
    </div>
  );
}
