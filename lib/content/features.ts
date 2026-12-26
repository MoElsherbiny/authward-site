export type MockupKey = "frameworks" | "password" | "otp" | "devices" | "travel" | "sessions" | "plugins" | "status" | "audit";

export type Feature = { title: string; body: string; mockup: MockupKey; href: string };

export const features: Feature[] = [
  { title: "Framework agnostic", body: "One handler built on Web Requests runs on Next.js, Workers, Hono and Node.js.", mockup: "frameworks", href: "/docs/integrations/nextjs" },
  { title: "Email and password", body: "Sign-up, verification, reset and password history, ready on install.", mockup: "password", href: "/docs/basic-usage" },
  { title: "Two-step, only when needed", body: "A one-time code is asked for only when a sign-in looks new or unusual.", mockup: "otp", href: "/docs/plugins/two-factor" },
  { title: "Trusted devices", body: "Remember a device for 30 days after a passed check. Revoke it any time.", mockup: "devices", href: "/docs/plugins/trusted-devices" },
  { title: "Impossible travel", body: "Stop sign-ins from two places no one could travel between in time.", mockup: "travel", href: "/docs/plugins/risk-checks" },
  { title: "Sessions you own", body: "Sessions live in your database. List, expire or revoke any of them.", mockup: "sessions", href: "/docs/concepts/sessions" },
  { title: "Plugin ecosystem", body: "Add organizations, magic links, passkeys and more when you need them.", mockup: "plugins", href: "/docs/plugins" },
  { title: "Risk scoring", body: "Each attempt is allowed, challenged or blocked from a 0 to 100 score.", mockup: "status", href: "/docs/concepts/risk-and-trust" },
  { title: "Audit log", body: "A record of sign-ins, failures and account changes you can export.", mockup: "audit", href: "/docs/plugins/audit-log" },
];
