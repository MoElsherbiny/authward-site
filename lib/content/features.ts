export type MockupKey = "password" | "otp" | "devices" | "travel" | "sessions" | "audit";

export type Feature = { title: string; body: string; mockup: MockupKey; href: string };

export const features: Feature[] = [
  { title: "Two-step, only when needed", body: "A one-time code is asked for only when a sign-in looks new or unusual.", mockup: "otp", href: "/docs/plugins/two-factor" },
  { title: "Impossible travel", body: "Stop sign-ins from two places no one could travel between in time.", mockup: "travel", href: "/docs/plugins/risk-checks" },
  { title: "Trusted devices", body: "Remember a device for 30 days after a passed check. Revoke it any time.", mockup: "devices", href: "/docs/plugins/trusted-devices" },
  { title: "Sessions you own", body: "Sessions live in your database. List, expire or revoke any of them.", mockup: "sessions", href: "/docs/concepts/sessions" },
  { title: "Email and password", body: "Sign-up, verification, reset and password history, ready on install.", mockup: "password", href: "/docs/basic-usage" },
  { title: "Audit log", body: "A record of sign-ins, failures and account changes you can export.", mockup: "audit", href: "/docs/plugins/audit-log" },
];
