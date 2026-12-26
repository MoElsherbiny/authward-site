import type { DocPage, DocSection } from "./types";
import * as start from "./pages/get-started";
import { contributing } from "./pages/contributing";
import * as concepts from "./pages/concepts";
import * as email from "./pages/email-password";
import * as adapters from "./pages/adapters";
import * as moreAdapters from "./pages/adapters-more";
import * as integrations from "./pages/integrations";
import * as moreIntegrations from "./pages/integrations-more";
import * as backends from "./pages/integrations-backends";
import { angular } from "./pages/angular";
import { expoPage } from "./pages/expo";
import { desktopPage } from "./pages/desktop";
import { runtimes, compatibility } from "./pages/runtimes";
import { otherFrameworksPage } from "./pages/other-frameworks";
import { sveltekit, nuxt, astro } from "./pages/fullstack";
import { reactRouter, tanstackStart, solidStart, qwik } from "./pages/fullstack-more";
import * as plugins from "./pages/plugins";
import { oauth } from "./pages/oauth-plugin";
import * as build from "./pages/plugins-build";
import * as reference from "./pages/reference";
import * as social from "./pages/social";
import * as providers from "./pages/social-providers";
import * as passwordless from "./pages/passwordless";
import * as guard from "./pages/plugins-guard";
import { passkey } from "./pages/passkey";
import { organization } from "./pages/organization";
import { accessControl } from "./pages/access-control";
import { security } from "./pages/security";
import { operatingPage } from "./pages/operating";
import { runbooksPage } from "./pages/runbooks";
import { deploymentPage } from "./pages/deployment";
import { testingPage } from "./pages/testing";
import { errorHandlingPage } from "./pages/error-handling";
import { upgradingPage } from "./pages/upgrading";
import { troubleshootingPage } from "./pages/troubleshooting";
import { support } from "./pages/support";
import { admin } from "./pages/admin";
import { dashboard } from "./pages/dashboard";
import { deviceAuthorization } from "./pages/device-authorization";
import { oidcProvider } from "./pages/oidc-provider";
import { mcpAuth } from "./pages/mcp-auth";
import { scim } from "./pages/scim";
import { ssoSetup } from "./pages/sso-setup";
import { webhooksPage } from "./pages/webhooks";
import { emailTemplatesPage } from "./pages/email-templates";
import { uiComponentsPage } from "./pages/ui-components";
import { uiGalleryPage } from "./pages/ui-gallery";
import { sso } from "./pages/sso";
import { saml } from "./pages/saml";
import { workers } from "./pages/workers";
import { cli, agentSkills } from "./pages/cli";
import { idpOverview, okta, entraId, googleWorkspace } from "./pages/idp-guides";
import { onelogin, jumpcloud, keycloak, auth0 } from "./pages/idp-guides-more";
import { enterpriseReadiness } from "./pages/enterprise-readiness";
import { apiKey } from "./pages/api-key";
import { usernamePage } from "./pages/username";
import { stripePage } from "./pages/stripe";
import { openApiPage } from "./pages/open-api";
import { sharedStoragePage } from "./pages/shared-storage";
import { clientCredentials } from "./pages/client-credentials";
import { jwt } from "./pages/jwt";
import { multiSession, oneTimeToken } from "./pages/sessions-plugins";
import { auditLog } from "./pages/audit-log";
import { privacy, compliance } from "./pages/privacy";
import { observability, devtools } from "./pages/operations";
import { migrateUsers } from "./pages/migrate";
import { fromAuthJs, fromBetterAuth } from "./pages/migrate-from";
import { fromAuth0, fromClerk, fromFirebase, fromSupabase } from "./pages/migrate-from-more";
import { b2bSaas, mobileApp } from "./pages/recipes";
import { apiKeysGuide, enterpriseSso } from "./pages/recipes-more";
import { allOptionsReference, apiPages, endpointsReference, errorCodesReference, eventsReference } from "./pages/api-reference";

// The order a reader needs: start, understand, secure & operate, do a whole job, then look up one part.
export const docSections: DocSection[] = [
  { title: "Get started", icon: "rocket", pages: [start.introduction, start.installation, start.basicUsage, agentSkills, start.comparison, support, contributing] },
  {
    title: "Concepts",
    icon: "book",
    pages: [
      email.emailPassword, social.socialSignIn, providers.socialProviders, concepts.sessions, concepts.client, concepts.api, concepts.cookies,
      concepts.database, concepts.typescript, concepts.hooks, concepts.rateLimit, concepts.risk, accessControl,
    ],
  },
  {
    title: "Security & operations",
    icon: "shield",
    pages: [security, operatingPage, runbooksPage, deploymentPage, observability, testingPage, errorHandlingPage, upgradingPage, troubleshootingPage],
  },
  { title: "Guides", icon: "book", pages: [b2bSaas, enterpriseSso, apiKeysGuide, mobileApp, sharedStoragePage] },
  { title: "Migrate", icon: "book", pages: [migrateUsers, fromBetterAuth, fromAuthJs, fromClerk, fromSupabase, fromFirebase, fromAuth0] },
  {
    title: "Adapters",
    icon: "database",
    pages: [
      adapters.adaptersOverview,
      adapters.drizzlePostgres,
      moreAdapters.prisma,
      adapters.kysely,
      moreAdapters.mongodb,
      adapters.cloudflareD1,
      moreAdapters.supabase,
      moreAdapters.memory,
      moreAdapters.custom,
    ],
  },
  {
    title: "Integrations",
    icon: "plug",
    pages: [
      compatibility,
      integrations.nextjs,
      sveltekit,
      nuxt,
      astro,
      reactRouter,
      tanstackStart,
      solidStart,
      qwik,
      integrations.node,
      moreIntegrations.fastify,
      moreIntegrations.nestjs,
      integrations.hono,
      backends.koa,
      backends.elysia,
      backends.adonisjs,
      workers,
      runtimes,
      otherFrameworksPage,
      angular,
      expoPage,
      desktopPage,
    ],
  },
  { title: "UI", icon: "device", pages: [uiComponentsPage, uiGalleryPage] },
  {
    title: "Plugins",
    icon: "puzzle",
    pages: [
      plugins.pluginsOverview, plugins.twoFactor, passkey, passwordless.magicLink, passwordless.emailOtp, passwordless.phoneNumber, usernamePage,
      oauth, passwordless.anonymous, passwordless.lastLoginMethod, multiSession, plugins.trustedDevices, plugins.riskChecks, guard.captcha,
      guard.haveIBeenPwned, build.buildPlugin,
    ],
  },
  {
    title: "Plugins for teams and business",
    icon: "users",
    pages: [organization, admin, dashboard, auditLog, privacy, webhooksPage, emailTemplatesPage, stripePage, sso, saml, scim, ssoSetup],
  },
  {
    title: "Plugins for APIs and other apps",
    icon: "globe",
    pages: [apiKey, jwt, clientCredentials, oidcProvider, mcpAuth, deviceAuthorization, oneTimeToken, openApiPage],
  },
  {
    title: "Enterprise guides",
    icon: "users",
    pages: [idpOverview, okta, entraId, googleWorkspace, onelogin, jumpcloud, keycloak, auth0, enterpriseReadiness, compliance],
  },
  {
    title: "Reference",
    icon: "code",
    pages: [reference.options, allOptionsReference, endpointsReference, eventsReference, reference.errors, errorCodesReference, cli, devtools],
  },
  { title: "API reference", icon: "code", pages: apiPages },
];

export const allDocs: DocPage[] = docSections.flatMap((s) => s.pages);

export function docHref(page: DocPage): string {
  return page.slug ? `/docs/${page.slug}` : "/docs";
}

export function getDoc(slug: string): DocPage | undefined {
  return allDocs.find((p) => p.slug === slug);
}

export function getNeighbors(slug: string) {
  const index = allDocs.findIndex((p) => p.slug === slug);
  return { prev: allDocs[index - 1], next: allDocs[index + 1] };
}

export function sectionOf(slug: string): DocSection | undefined {
  return docSections.find((s) => s.pages.some((p) => p.slug === slug));
}
