/** Product drawings for the home page. Sample data, not live, so all of it is hidden from screen readers. */

const frame = "rounded-xl border border-line bg-ink";
const input = "rounded-md border border-line px-4 py-2.5 text-[15px]";

/** A sign-in form with the code step in front of it. */
export function ChallengeMockup() {
  return (
    <div aria-hidden className="grid sm:h-[31rem] sm:grid-cols-12 sm:[mask-image:linear-gradient(black_72%,transparent)]">
      <div className={`${frame} p-6 max-sm:hidden sm:col-span-7 sm:col-start-1 sm:row-start-1 sm:mt-16 sm:p-9`}>
        <p className="heading text-2xl text-subtle">Sign in</p>
        <div className="mt-6 max-w-56 space-y-3 text-subtle">
          <p className={input}>nour@example.com</p>
          <p className={`${input} tracking-[0.25em]`}>••••••••</p>
          <p className="rounded-md bg-raised py-2.5 text-center text-[15px] font-semibold">Sign in</p>
        </div>
      </div>
      <div className={`${frame} p-6 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.35)] sm:col-span-7 sm:col-start-6 sm:row-start-1 sm:p-9`}>
        <p className="heading text-2xl">Enter the code</p>
        <p className="mt-2 text-muted">This device is new, so we sent a code to nour@example.com.</p>
        <div className="mt-6 flex gap-2">
          {["4", "8", "2", "9", "", ""].map((digit, i) => (
            <span key={i} className={`flex h-14 min-w-0 flex-1 items-center justify-center rounded-md border text-2xl font-semibold ${i === 4 ? "border-fg" : "border-line"}`}>{digit}</span>
          ))}
        </div>
        <p className="mt-6 flex items-center gap-3"><span className="h-4 w-4 rounded-[4px] bg-fg" />Trust this device for 30 days</p>
        <dl className="mt-6 border-t border-line pt-3 text-[15px]">
          {[["New device", "+40"], ["Risk score", "40 of 100"], ["Answer", "Ask for a code"]].map(([key, value]) => (
            <div key={key} className="flex justify-between gap-4 py-1.5"><dt className="text-muted">{key}</dt><dd className="font-semibold">{value}</dd></div>
          ))}
        </dl>
      </div>
    </div>
  );
}

const menu = ["Sessions", "Devices", "Audit log", "Members", "Settings"];
const sessions = [
  { name: "Chrome on macOS", meta: "Cairo, now", tag: "Current" },
  { name: "Safari on iPhone", meta: "Cairo, 2 days ago", tag: "Trusted" },
  { name: "Firefox on Windows", meta: "Toronto, 22 minutes after Cairo", tag: "Blocked" },
  { name: "Edge on Windows", meta: "Alexandria, 6 days ago", tag: "Trusted" },
  { name: "Chrome on Android", meta: "Giza, 3 weeks ago", tag: "Expired" },
];

/** A small account console: the menu on the side, sessions in the middle. */
export function SessionsMockup() {
  return (
    <div aria-hidden className={`${frame} grid overflow-hidden sm:h-[31rem] sm:grid-cols-[11rem_1fr] sm:[mask-image:linear-gradient(black_78%,transparent)]`}>
      <ul className="border-e border-line p-4 text-[15px] text-muted max-sm:hidden">
        {menu.map((item, i) => <li key={item} className={`rounded-md px-3 py-2 ${i === 0 ? "bg-raised font-semibold text-fg" : ""}`}>{item}</li>)}
      </ul>
      <div className="p-5 sm:p-8">
        <p className="heading text-2xl">Sessions</p>
        <ul className="mt-4">
          {sessions.map((row) => (
            <li key={row.name} className="flex items-center justify-between gap-4 border-t border-line py-3">
              <span className="min-w-0 font-semibold">{row.name}<span className="block text-[15px] font-normal text-subtle">{row.meta}</span></span>
              <span className={`shrink-0 text-[15px] ${row.tag === "Blocked" ? "text-one" : row.tag === "Trusted" ? "text-zero" : "text-subtle"}`}>{row.tag}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
