import data from "../reference-data.json";
import type { Block, DocPage } from "../types";

// These pages are built from the reference that the Authward repo generates from its source.
// Refresh it with `node scripts/sync-reference.mjs <path to reference.json>`.

type Endpoint = (typeof data.endpoints)[number];

const code = (text: string) => (text ? `\`${text}\`` : "");
const short = (text: string) => /^(.+?[.!?])(\s|$)/.exec(text)?.[1] ?? text;
const dir = (pkg: string) => pkg.replace("@authward/", "");
const packageName = (pkg: string) => (pkg.startsWith("@") ? pkg : `@authward/${pkg}`);

function byPackage<T extends { pkg: string }>(items: T[]): [string, T[]][] {
  const groups = new Map<string, T[]>();
  for (const item of items) groups.set(item.pkg, [...(groups.get(item.pkg) ?? []), item]);
  const rank = (name: string) => (dir(name) === "core" ? "" : dir(name));
  return [...groups].sort(([a], [b]) => rank(a).localeCompare(rank(b), "en"));
}

/** `/organization/list-members` is `authClient.organization.listMembers`. */
function clientCall(endpoint: Endpoint): string {
  if (endpoint.serverOnly) return endpoint.key ? code(`auth.api.${endpoint.key}`) : "Server only";
  if (/[:.]/.test(endpoint.path)) return "HTTP only";
  const segments = endpoint.path.slice(1).split("/").map((s) => s.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase()));
  return code(`authClient.${segments.join(".")}`);
}

export const endpointsReference: DocPage = {
  slug: "reference/endpoints",
  title: "Endpoints",
  description: "Every route, with its method, the client call for it and what it does.",
  blocks: [
    {
      type: "p",
      text: "Paths are relative to `basePath`, which is `/api/auth` by default. Routes marked with `auth.api` exist only on the server API and are never reachable over HTTP. Routes with a parameter in the path, such as provider callbacks, are visited by browsers and identity providers rather than called from the client.",
    },
    ...byPackage(data.endpoints).flatMap(([pkg, items]): Block[] => [
      { type: "h2", text: pkg },
      {
        type: "table",
        head: ["Method", "Path", "Call", "What it does"],
        rows: items.map((e) => [code(e.method), code(e.path), clientCall(e), short(e.doc)]),
      },
    ]),
  ],
};

export const eventsReference: DocPage = {
  slug: "reference/events",
  title: "Events",
  description: "Every security event, as delivered to onEvent, the audit log and webhooks.",
  blocks: [
    {
      type: "p",
      text: "Each event has `type`, `userId`, `actorId`, `sessionId`, `ipAddress`, `userAgent`, `detail` and `createdAt`. Subscribe with the `onEvent` option, store them with the [audit log](/docs/plugins/audit-log) or send them out with [webhooks](/docs/plugins/webhooks).",
    },
    {
      type: "table",
      head: ["Event", "Emitted by", "When"],
      rows: data.events.map((e) => [code(e.type), code(e.pkg), e.description]),
    },
  ],
};

export const errorCodesReference: DocPage = {
  slug: "reference/error-codes",
  title: "Error code index",
  description: "Every error code with its HTTP status, package and default message.",
  blocks: [
    {
      type: "p",
      text: "Every error is an `AuthwardError` with a stable `code`, an HTTP `status` and a safe `message`. [Errors](/docs/reference/errors) explains how to handle them.",
    },
    ...byPackage(data.codes).flatMap(([pkg, items]): Block[] => [
      { type: "h2", text: pkg },
      {
        type: "table",
        head: ["Code", "Status", "Default message"],
        rows: items.map((c) => [code(c.code), String(c.status), c.message]),
      },
    ]),
  ],
};

export const allOptionsReference: DocPage = {
  slug: "reference/all-options",
  title: "All options",
  description: "Every options type in every package, with each property, its type and its default.",
  blocks: [
    { type: "p", text: "Start with [Options](/docs/reference/options) for `createAuth`. This page lists every options type, grouped by package." },
    ...byPackage(data.options.map((o) => ({ ...o, pkg: o.importPath.split("/").slice(0, 2).join("/") }))).flatMap(
      ([pkg, types]): Block[] => [
        { type: "h2", text: pkg },
        ...types.flatMap((t): Block[] => [
          { type: "h3", text: t.name, id: `${dir(pkg)}-${t.name}`.toLowerCase() },
          ...(t.doc ? [{ type: "p", text: `From ${code(t.importPath)}. ${t.doc}` } as Block] : []),
          {
            type: "table",
            head: ["Option", "Type", "Default", "Description"],
            rows: t.properties.map((p) => [code(p.optional ? `${p.name}?` : p.name), code(p.type), code(p.default), p.doc]),
          },
        ]),
      ],
    ),
  ],
};

/** One page per package: every export of each of its entry points. */
export const apiPages: DocPage[] = byPackage(data.api).map(([pkg, modules]) => {
  const name = packageName(pkg);
  return {
    slug: `reference/api/${dir(pkg)}`,
    title: name,
    description: `Every export of ${name}, with its kind and what it does.`,
    blocks: modules.flatMap((m): Block[] => {
      const own = m.exports.filter((e) => !e.from);
      const again = m.exports.filter((e) => e.from);
      return [
        { type: "h2", text: m.importPath },
        { type: "code", lang: "ts", code: `import { ${own[0]?.name ?? "…"} } from "${m.importPath}";` },
        { type: "table", head: ["Export", "Kind", "What it is"], rows: own.map((e) => [code(e.name), e.kind, e.doc]) },
        ...(again.length > 0
          ? [{ type: "p", text: `Also re-exported for convenience: ${again.map((e) => `${code(e.name)} from ${code(e.from)}`).join(", ")}.` } as Block]
          : []),
      ];
    }),
  };
});
