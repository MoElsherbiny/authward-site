import type { DocPage } from "../types";

export const accessControl: DocPage = {
  slug: "concepts/access-control",
  title: "Access control",
  description: "Roles and permissions that give the same answer on the server and in the browser.",
  blocks: [
    { type: "p", text: "Access control belongs to the [organization](/docs/plugins/organization) plugin: it decides what each member may do. Permissions are `resource:action` pairs, such as `member:delete`. A role is the list of pairs it grants. A check passes only when one of the member's roles grants every pair asked for, and anything not granted is denied." },
    { type: "h2", text: "Built-in roles" },
    {
      type: "table",
      head: ["Permission", "owner", "admin", "member"],
      rows: [
        ["`organization:update`", "Yes", "Yes", ""],
        ["`organization:delete`", "Yes", "", ""],
        ["`member:*`, `invitation:*`", "Yes", "Yes", ""],
        ["`team:*`, `role:*`, `relation:*`, `api-key:*`", "Yes", "Yes", ""],
      ],
    },
    { type: "p", text: "Members can read the organization, its members, teams and roles. Only owners make or change owners, and an organization always keeps at least one owner." },
    { type: "h2", text: "Your own resources" },
    { type: "p", text: "Import access control helpers from the dedicated `@authward/plugins/access` subpath so browser bundles only pull permission logic (`createAccessControl`, `hasPermission`, `defaultAccessControl`, `defaultStatements`, `ownerRole`, `adminRole` and `memberRole`). The same helpers are also re-exported from `@authward/plugins/client`. Every server plugin in `@authward/plugins` also ships as its own tree-shakeable `@authward/plugins/<name>` subpath, such as `@authward/plugins/organization`." },
    {
      type: "code",
      lang: "ts",
      filename: "permissions.ts",
      code: `import { createAccessControl, defaultStatements } from "@authward/plugins/access";\n\nexport const ac = createAccessControl({\n  ...defaultStatements,\n  project: ["create", "update", "delete"],\n  billing: ["view", "manage"],\n});\n\nexport const roles = {\n  owner: ac.newRole({ ...defaultStatements, project: ["create", "update", "delete"], billing: ["view", "manage"] }),\n  admin: ac.newRole({ member: ["create", "update", "delete"], project: ["create", "update"], billing: ["view"] }),\n  member: ac.newRole({ project: ["create"] }),\n};`,
    },
    { type: "code", lang: "ts", filename: "auth.ts", code: `import { organization } from "@authward/plugins/organization";\n\norganization({ accessControl: ac, roles });` },
    { type: "p", text: "`newRole` refuses a pair that isn't in the statements, so a typo fails at start-up rather than when someone is refused. Your `roles` replace the built-in ones, so list everything a role should still do: the `admin` above can no longer invite people. Resource and role names use letters, digits, dashes and underscores. Keep this file where both your server and your client can import it." },
    { type: "h2", text: "Check on the server" },
    { type: "code", lang: "ts", code: `const { success } = await auth.api.hasPermission({\n  headers: request.headers,\n  body: { permission: { project: ["delete"] } },\n});\nif (!success) return new Response("Forbidden", { status: 403 });` },
    { type: "h2", text: "Check in the browser" },
    { type: "code", lang: "ts", code: `import { hasPermission } from "@authward/plugins/access";\nimport { roles } from "./permissions";\n\nconst canDelete = hasPermission({ roles: member.role, permission: "project:delete", roleMap: roles });` },
    { type: "callout", tone: "note", text: "The browser check gives the same answer as the server for every role defined in code, with no request. Use it to show or hide buttons; the server still checks every request. `authClient.organization.hasPermission` asks the server and also counts custom roles." },
    { type: "h2", text: "Custom roles" },
    { type: "code", lang: "ts", code: `await authClient.organization.createRole({ role: "recruiter", permission: { invitation: ["create"] } });\nawait authClient.organization.listRoles();\nawait authClient.organization.deleteRole({ role: "recruiter" });` },
    {
      type: "list",
      items: [
        "A custom role grants only pairs from `accessControl`, and only pairs its creator holds, so nobody can make a role stronger than their own.",
        "A role that members still hold can't be deleted, and built-in names can't be reused.",
        "A member can hold several roles, such as `admin,billing`. A pair is allowed when any of them grants it.",
      ],
    },
    { type: "h2", text: "Building a multi-tenant app" },
    {
      type: "steps",
      items: [
        { title: "Set `baseURL`", text: "Invitation links then point at your app whatever host a request claims." },
        { title: "Scope your tables", text: "Give each table an `organizationId` and read it from `auth.api.getActiveMember`, never from the request body.", code: { lang: "ts", code: `const member = await auth.api.getActiveMember({ headers: request.headers });\nconst projects = await db.project.findMany({ where: { organizationId: member.organizationId } });` } },
        { title: "Check before writes", text: "Call `hasPermission`, and look rows up by both their id and the organization id. A row from another organization should read as not found." },
        { title: "Build the accept page", text: "Show the invitation with `getInvitation`, then call `acceptInvitation`. The invitee signs in with the invited email." },
      ],
    },
  ],
};
