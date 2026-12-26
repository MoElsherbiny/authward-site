import { installTabs } from "../helpers";
import type { DocPage } from "../types";
import { updateDatabase } from "./shared";

export const auditLog: DocPage = {
  slug: "plugins/audit-log",
  title: "Audit log",
  description: "A tamper-evident record of every security event, with retention rules, exports and SIEM forwarding.",
  blocks: [
    { type: "p", text: "`auditLog()` records sign-ups, sign-ins and failures, challenges and blocks, password and email changes, ended sessions, two-factor changes, admin actions and more. Users can read their own history. Your server can search everyone's, export it, forward it to a SIEM (a service that collects security logs, such as Splunk) and check that nobody changed it." },
    installTabs("@authward/plugins"),
    { type: "code", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { auditLog } from "@authward/plugins";\n\nexport const auth = createAuth({\n  // ...\n  plugins: [\n    auditLog({\n      retentionDays: 90,\n      retention: { "admin.*": 365, "sign-in.failed": 30 },\n      forward: (event) => siem.send(event), // your own log service, optional\n    }),\n  ],\n});` },
    updateDatabase("It adds the `auditEvent` and `auditHead` tables."),
    { type: "p", text: "It records every [event](/docs/reference/events) of Authward and its plugins. Add `auditLogClient()` from `@authward/plugins/client` to the client." },
    { type: "h2", text: "Options" },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`retentionDays`", "`90`", "Days to keep an event when no rule matches. Expired rows are removed as new ones arrive, at most hourly. In a quiet app, run `auth.api.purgeExpired()` daily."],
        ["`retention`", "none", "Days per event type, or per prefix ending in `*`. An exact type beats a prefix, and a longer prefix wins."],
        ["`events`", "every event", "The event types to keep."],
        ["`forward`", "none", "Called with each stored event, in the background. An error is logged and never loses the stored row."],
        ["`forwardTimeout`", "`5000`", "Milliseconds before a `forward` call is given up."],
      ],
    },
    { type: "h2", text: "Reading and exporting" },
    { type: "code", lang: "ts", code: `// The signed-in user's own history\nconst { data } = await authClient.auditLog.list({ query: { limit: 20 } });\n\n// Anyone's events, from your server only\nawait auth.api.queryAuditEvents({ query: { userId, type: "admin.*", limit: 50 } });\nawait auth.api.exportAuditEvents({ query: { format: "ndjson" } }); // or "json", "csv"` },
    { type: "p", text: "`ndjson` is one event per line, the format most SIEMs and log shippers read. CSV cells that start with `=`, `+`, `-` or `@` are escaped, so a spreadsheet won't run them as formulas. The server routes aren't reachable over HTTP, so check who is asking before you pass their answer on." },
    { type: "p", text: "One export holds up to 10,000 events, newest first. When there are more, `nextCursor` is set: call again with it as `cursor` until it is `null`." },
    { type: "h2", text: "Tamper evidence" },
    { type: "p", text: "Each row is signed with a key made from your auth secret and carries the hash of the row written before it. The end of each chain is signed too. Someone who can write to your database but doesn't have the secret can't forge a signature." },
    { type: "code", lang: "ts", code: `const result = await auth.api.verifyAuditLog({ query: { checkpoint: lastCheckpoint } });\n// { valid: true, checked: 1840, erased: 3, problems: [], checkpoint: "W1sicThW..." }\nawait objectStore.put("audit-checkpoint", result.checkpoint);` },
    {
      type: "table",
      head: ["Problem", "What it means"],
      rows: [
        ["`edited`", "A row's type, detail, time, user, IP address or expiry was changed."],
        ["`missing-previous`", "A row was deleted from the middle of the log before it expired."],
        ["`unsigned`", "A row was added by hand, or its signature was removed."],
        ["`duplicate`", "A signed row was copied in a second time."],
        ["`missing-newest`", "The newest rows were deleted, or the whole table was emptied."],
        ["`head-edited`, `heads-missing`", "The stored ends of the chains were changed or deleted."],
        ["`missing-checkpoint`", "A row from your last checkpoint is gone."],
      ],
    },
    { type: "p", text: "Rows signed with a retired secret still verify while it is in `previousSecrets`. Several servers writing at once each keep their own chain, which the check accepts." },
    { type: "callout", tone: "warn", text: "Someone who puts back an older copy of both tables leaves a log that looks right. Store `checkpoint` where the database can't reach it, such as write-once object storage, and pass it to the next check." },
    { type: "h2", text: "Erasing a user" },
    { type: "p", text: "For an erasure request, `eraseAuditUser(context, userId)` clears the user id, IP address and user agent from that user's events. The record of what happened stays, and the log still verifies: these rows are counted as `erased`. The [privacy](/docs/plugins/privacy) plugin does this for you when it removes a user." },
    { type: "code", lang: "ts", code: `import { eraseAuditUser } from "@authward/plugins";\n\nawait eraseAuditUser(await auth.$context, userId);` },
    { type: "callout", tone: "note", text: "Event `detail` never holds passwords, tokens or full email addresses. They are redacted before an event is stored." },
  ],
};
