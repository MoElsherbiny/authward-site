/** Small UI drawings for the feature cards: sign-in related. */

export function FrameworksMockup() {
  const items = ["Next.js", "Workers", "Hono", "Node.js"];
  return (
    <div className="flex flex-wrap items-center gap-2">
      {items.map((name) => (
        <span key={name} className="rounded-md border border-line bg-ink px-2 py-1 text-[11px]">{name}</span>
      ))}
      <span className="rounded-md border border-dashed border-line px-2 py-1 text-[11px] text-subtle">+3</span>
    </div>
  );
}

export function PasswordMockup() {
  return (
    <div className="w-full max-w-[220px] space-y-2">
      <div className="rounded-md border border-line bg-ink px-3 py-1.5 text-[11px] text-muted">nour@example.com</div>
      <div className="rounded-md border border-line bg-ink px-3 py-1.5 text-[11px] tracking-[0.3em] text-muted">••••••••••</div>
      <div className="rounded-md bg-fg py-1.5 text-center text-[11px] font-medium text-ink">Sign in</div>
    </div>
  );
}

export function OtpMockup() {
  const digits = ["4", "8", "2", "9", "", ""];
  return (
    <div className="flex gap-2">
      {digits.map((d, i) => (
        <span
          key={i}
          className={`flex h-9 w-7 items-center justify-center rounded-md border bg-ink font-mono text-sm ${i === 4 ? "border-fg/60 shadow-[0_0_12px_-2px_var(--glow)]" : "border-line"}`}
        >
          {d}
        </span>
      ))}
    </div>
  );
}

export function DevicesMockup() {
  const rows = [
    { name: "MacBook Pro", meta: "Cairo · now", trusted: true },
    { name: "Pixel 9", meta: "Cairo · 2 days ago", trusted: true },
    { name: "Unknown device", meta: "Berlin · 1 hour ago", trusted: false },
  ];
  return (
    <ul className="w-full space-y-2">
      {rows.map((r) => (
        <li key={r.name} className="flex items-center justify-between gap-2 rounded-md border border-line bg-ink px-3 py-1.5 text-[11px]">
          <span className="min-w-0 truncate">{r.name}<span className="ml-2 text-subtle">{r.meta}</span></span>
          <span className={`${r.trusted ? "text-emerald-500" : "text-amber-500"}`}>{r.trusted ? "trusted" : "new"}</span>
        </li>
      ))}
    </ul>
  );
}

export function TravelMockup() {
  return (
    <div className="flex w-full flex-col items-center gap-3 text-[11px]">
      <span className="whitespace-nowrap rounded-full border border-red-500/40 bg-ink px-2 py-0.5 text-[10px] text-red-500">
        9,000 km in 20 min
      </span>
      <div className="flex w-full items-center gap-2">
        <span className="whitespace-nowrap rounded-md border border-line bg-ink px-2 py-1">Cairo 14:02</span>
        <span aria-hidden className="h-px min-w-4 flex-1 bg-gradient-to-r from-fg/50 via-red-500/70 to-red-500/50" />
        <span className="whitespace-nowrap rounded-md border border-red-500/40 bg-ink px-2 py-1 text-red-500">Toronto 14:22</span>
      </div>
    </div>
  );
}
