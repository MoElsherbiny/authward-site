import type { MockupKey } from "@/lib/content/features";

/** Small product drawings for the feature tiles. Sample data, not live. */

function Otp() {
  return (
    <div className="flex w-full max-w-md gap-1.5 sm:gap-3">
      {["4", "8", "2", "9", "", ""].map((digit, i) => (
        <span key={i} className={`pixel flex h-16 min-w-0 flex-1 items-center justify-center border-b-4 bg-ink text-4xl sm:h-24 sm:text-6xl ${i === 4 ? "border-zero" : "border-fg/25"}`}>{digit}</span>
      ))}
    </div>
  );
}

function Travel() {
  return (
    <div className="w-full">
      <p className="pixel text-4xl text-one">9,000 km</p>
      <p className="mt-1 text-one">in 20 minutes</p>
      <div className="mt-8 flex items-center gap-3" aria-hidden>
        <span className="h-3 w-3 bg-zero" />
        <span className="h-0.5 flex-1 bg-fg/30" />
        <span className="h-3 w-3 bg-one" />
      </div>
      <div className="mt-2 flex justify-between text-[15px]"><span>Cairo 14:02</span><span>Toronto 14:22</span></div>
    </div>
  );
}

function Rows({ rows }: { rows: { name: string; meta?: string; tag: string; tone: string }[] }) {
  return (
    <ul className="w-full">
      {rows.map((row) => (
        <li key={row.name + row.tag + row.meta} className="flex min-h-14 items-center justify-between gap-4 border-b border-line last:border-0">
          <span className="min-w-0">{row.name}{row.meta ? <span className="block text-sm text-subtle">{row.meta}</span> : null}</span>
          <span className={`shrink-0 text-[15px] ${row.tone}`}>{row.tag}</span>
        </li>
      ))}
    </ul>
  );
}

const devices = [
  { name: "MacBook Pro", meta: "Cairo, now", tag: "Trusted", tone: "text-zero" },
  { name: "Pixel 9", meta: "Cairo, 2 days ago", tag: "Trusted", tone: "text-zero" },
  { name: "Unknown device", meta: "Berlin, 1 hour ago", tag: "New", tone: "text-one" },
];
const sessions = [
  { name: "Chrome on macOS", tag: "Current", tone: "text-subtle" },
  { name: "Safari on iPhone", tag: "Revoke", tone: "text-one" },
  { name: "Firefox on Linux", tag: "Revoke", tone: "text-one" },
];
const events = [
  { name: "sign-in", meta: "nour@example.com", tag: "2 min ago", tone: "text-subtle" },
  { name: "code-passed", meta: "nour@example.com", tag: "2 min ago", tone: "text-subtle" },
  { name: "sign-in-failed", meta: "ali@example.com", tag: "9 min ago", tone: "text-one" },
];

function Password() {
  return (
    <div className="w-full max-w-xs space-y-3">
      <div className="border border-fg/30 bg-ink px-4 py-3 text-[15px]">nour@example.com</div>
      <div className="border border-fg/30 bg-ink px-4 py-3 tracking-[0.3em]">••••••••••</div>
      <div className="bg-fg py-3 text-center text-[15px] font-medium text-ink">Sign in</div>
    </div>
  );
}

export const mockups: Record<MockupKey, () => React.ReactNode> = {
  otp: Otp,
  travel: Travel,
  devices: () => <Rows rows={devices} />,
  sessions: () => <Rows rows={sessions} />,
  password: Password,
  audit: () => <Rows rows={events} />,
};
