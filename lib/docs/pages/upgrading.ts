import { site } from "@/lib/site";
import type { DocPage } from "../types";

export const upgradingPage: DocPage = {
  slug: "guides/upgrading",
  title: "Upgrading",
  description: "Upgrade all @authward/* packages in lockstep, check schema drift in CI, migrate safely and rotate secrets.",
  blocks: [
    { type: "p", text: "All `@authward/*` packages share one lockstep version. Mixing versions across packages (such as `@authward/core` and `@authward/plugins` on different releases) is not supported and can cause type or runtime mismatches." },
    { type: "h2", text: "Upgrade workflow" },
    {
      type: "steps",
      items: [
        {
          title: "Review the release notes",
          text: `Check the [GitHub releases](${site.github}/releases) and [CHANGELOG.md](${site.github}/blob/main/CHANGELOG.md) for new tables or columns, deprecated options and security default changes.`,
        },
        {
          title: "Upgrade every package in lockstep",
          text: "The CLI detects your package manager (`pnpm`, `npm`, `yarn` or `bun`), moves every `@authward/*` dependency and devDependency to the same version, never downgrades and leaves workspace links alone.",
          code: { lang: "bash", code: "npx @authward/cli@latest upgrade --preview\nnpx @authward/cli@latest upgrade" },
        },
        {
          title: "Update your database schema",
          text: "Whenever an upgrade adds tables, columns or indexes for core or enabled plugins, update your schema before deploying.",
        },
        {
          title: "Refresh AI agent skills",
          text: "If your repo includes agent skills, refresh them so coding agents match the new API.",
          code: { lang: "bash", code: "npx @authward/cli skills add --overwrite" },
        },
        {
          title: "Run production checks",
          text: "Confirm lockstep versions, schema alignment and security posture before deploying.",
          code: { lang: "bash", code: "npx @authward/cli doctor --production" },
        },
      ],
    },
    { type: "h2", text: "Schema migrations by adapter" },
    {
      type: "tabs",
      tabs: [
        { label: "Drizzle", lang: "bash", code: "npx @authward/cli generate\nnpx drizzle-kit generate\nnpx drizzle-kit migrate" },
        { label: "Prisma", lang: "bash", code: "npx @authward/cli generate --output prisma/auth.prisma\nnpx prisma migrate dev\nnpx prisma generate" },
        { label: "Kysely", lang: "bash", code: "npx @authward/cli migrate        # interactive\nnpx @authward/cli migrate --yes  # in CI or deploy pipelines" },
        { label: "SQL / D1", lang: "bash", code: "npx @authward/cli generate --adapter sql --provider sqlite --diff --output migrations/0002_auth.sql\nnpx wrangler d1 migrations apply auth --remote" },
      ],
    },
    { type: "p", text: "`@authward/mongodb` creates required indexes automatically at startup unless `createIndexes: false` is set." },
    { type: "h2", text: "Guard schema drift in CI" },
    { type: "p", text: "Run `generate --check` in CI so an upgrade or new plugin can never ship without updating your schema file:" },
    { type: "code", lang: "bash", code: "npx @authward/cli generate --check" },
    { type: "p", text: "`--check` writes nothing and exits with `1` when the schema file is out of date. Formatting differences and your own tables or relations are ignored." },
    { type: "h2", text: "Planned secret rotation (reseal)" },
    { type: "p", text: "When rotating `AUTH_SECRET` as part of a maintenance window, deploy with the new secret in `AUTH_SECRET` and the old one in `AUTH_PREVIOUS_SECRETS`, then re-encrypt stored secrets (TOTP secrets, OAuth tokens, SSO and webhook secrets, JWKS signing keys):" },
    { type: "code", lang: "bash", code: "npx @authward/cli reseal --preview\nnpx @authward/cli reseal" },
    { type: "p", text: "On Cloudflare Workers, run `auth.api.resealSecrets({ body: {} })` from a protected job instead. Remove the old secret only after `reseal --preview` exits with `0` and `session.maxLifetime` (default 30 days) has elapsed. Never place a leaked secret in `AUTH_PREVIOUS_SECRETS` — follow the [emergency rotation runbook](/docs/security/runbooks#emergency-rotation-leaked-secret) instead." },
    { type: "h2", text: "Versioning and deprecations" },
    { type: "p", text: "Authward follows semantic versioning: APIs scheduled for removal are marked `@deprecated` for at least one minor release before removal in a major release. Security fixes may tighten unsafe behavior in a minor or patch release. See [Versioning and support](/docs/support) for supported release lines and runtime windows." },
  ],
};
