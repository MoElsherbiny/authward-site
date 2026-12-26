/** Small UI drawings for the feature cards: sessions, plugins, risk and logs. */

export function SessionsMockup() {
  const rows = [["Chrome on macOS", "Current"], ["Safari on iPhone", "Revoke"], ["Firefox on Linux", "Revoke"]];
  return (
    <ul className="w-full space-y-2">
      {rows.map(([name, action]) => (
        <li key={name} className="flex items-center justify-between gap-2 rounded-md border border-line bg-ink px-3 py-1.5 text-[11px]">
          {name}
          <span className={`${action === "Current" ? "text-subtle" : "text-red-500"}`}>{action}</span>
        </li>
      ))}
    </ul>
  );
}

export function PluginsMockup() {
  const names = ["twoFactor", "trustedDevices", "riskChecks", "auditLog", "admin", "oauth", "passkey"];
  return (
    <div className="flex flex-wrap gap-2">
      {names.map((n) => (
        <span key={n} className="rounded-full border border-line bg-ink px-2.5 py-0.5 font-mono text-[11px]">{n}()</span>
      ))}
    </div>
  );
}

export function StatusMockup() {
  const chips = [
    { label: "allowed", score: 8, tone: "border-emerald-500/40 text-emerald-500" },
    { label: "challenged", score: 46, tone: "border-amber-500/40 text-amber-500" },
    { label: "blocked", score: 91, tone: "border-red-500/40 text-red-500" },
  ];
  return (
    <div className="flex flex-wrap gap-2">
      {chips.map((c) => (
        <span key={c.label} className={`rounded-full border bg-ink px-2.5 py-1 text-[11px] ${c.tone}`}>
          {c.label} · {c.score}
        </span>
      ))}
    </div>
  );
}

export function AuditMockup() {
  const events = [["sign-in", "nour@example.com", "2m"], ["code-passed", "nour@example.com", "2m"], ["sign-in-failed", "ali@example.com", "9m"]];
  return (
    <ul className="w-full space-y-2 text-[11px]">
      {events.map(([event, who, ago]) => (
        <li key={event + ago} className="flex items-center gap-2">
          <span className={`h-1.5 w-1.5 rounded-full ${event.includes("failed") ? "bg-red-500" : "bg-emerald-500"}`} />
          <span>{event}</span>
          <span className="truncate text-subtle">{who}</span>
          <span className="ml-auto text-subtle">{ago}</span>
        </li>
      ))}
    </ul>
  );
}
