import { installTabs } from "../helpers";
import type { DocPage } from "../types";
import { updateDatabase } from "./shared";

export const stripePage: DocPage = {
  slug: "plugins/stripe",
  title: "Stripe billing",
  description: "Plans, checkout, trials, seats and entitlements for users and organizations.",
  blocks: [
    { type: "p", text: "`@authward/stripe` sells subscriptions to your users or organizations. Stripe's webhooks only tell it to read the subscription again, so late, repeated and reordered events do no harm." },
    installTabs("@authward/stripe"),
    { type: "code", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { stripe } from "@authward/stripe";\n\nexport const auth = createAuth({\n  // ...\n  plugins: [\n    stripe({\n      apiKey: process.env.STRIPE_SECRET_KEY!,\n      webhookSecret: process.env.STRIPE_WEBHOOK_SECRET!,\n      plans: [\n        {\n          name: "pro",\n          prices: { month: "price_123", year: "price_456" },\n          trialDays: 14,\n          features: ["export"],\n          limits: { projects: 10 },\n        },\n      ],\n    }),\n  ],\n});` },
    updateDatabase("It adds the `stripeCustomer`, `stripeSubscription` and `stripeEvent` tables."),
    { type: "h2", text: "Set up Stripe" },
    {
      type: "steps",
      items: [
        { title: "Create the products", text: "One product for each plan, with a recurring price per interval. Put the price ids in `prices`." },
        { title: "Add a webhook endpoint", text: "Point it at `https://your-app.com/api/auth/stripe/webhook`, with the snapshot payload format. Choose `checkout.session.completed`, `invoice.paid`, `invoice.payment_failed`, `customer.deleted`, and `customer.subscription.` with `created`, `updated`, `deleted`, `paused` and `resumed`. Copy its signing secret." },
        { title: "Turn on the customer portal", text: "In the Stripe Dashboard." },
        { title: "Limit customers to one subscription", text: "In the Checkout settings, so two open checkouts can't both be paid." },
        { title: "Test it locally", text: "The Stripe CLI sends you events and prints a signing secret to use. Then subscribe with one of Stripe's test cards.", code: { lang: "bash", code: "stripe listen --forward-to localhost:3000/api/auth/stripe/webhook" } },
      ],
    },
    { type: "h2", text: "Sell a plan" },
    { type: "code", lang: "ts", filename: "auth-client.ts", code: `import { createAuthClient } from "@authward/client/react";\nimport { stripeClient } from "@authward/stripe/client";\nimport type { auth } from "./auth";\n\nexport const authClient = createAuthClient<typeof auth>({ plugins: [stripeClient()] });` },
    { type: "code", lang: "ts", code: `const { data } = await authClient.stripe.checkout({\n  plan: "pro",\n  interval: "year",\n  successURL: "/welcome",\n  cancelURL: "/pricing",\n});\nif (data) location.assign(data.url);` },
    { type: "p", text: "`stripe.portal`, `stripe.changePlan`, `stripe.cancel`, `stripe.resume`, `stripe.subscriptions` and `stripe.entitlements` cover the rest. Pass an `organizationId` to act for an [organization](/docs/plugins/organization) instead of the user. People can come back to `successURL` before the webhook arrives, so read `stripe.entitlements()` again until it is `active`." },
    { type: "h2", text: "Check a plan" },
    { type: "p", text: "Always check on the server. The browser may read the same answer to decide what to show, never what is allowed." },
    { type: "code", lang: "ts", code: `import { hasFeature } from "@authward/stripe";\n\nconst access = await auth.api.stripeEntitlements({ body: { userId } });\nif (!hasFeature(access, "export")) return new Response("Upgrade to export", { status: 402 });` },
    { type: "h2", text: "Options" },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`apiKey` or `client`", "one is required", "Your secret key, or an official `stripe` client, version 17 to 23"],
        ["`webhookSecret`", "required", "The endpoint's signing secret, or a list while you change it"],
        ["`plans`", "required", "`name`, `prices`, `trialDays`, `seats`, `features`, `limits`"],
        ["`authorizeOrganization`", "owners and admins", "Who may manage an organization's billing"],
        ["`allowPastDue`", "`true`", "Keep access while Stripe retries a payment"],
        ["`trialWithoutCard`", "`false`", "Start trials without a card"],
        ["`allowPromotionCodes`, `automaticTax`", "`false`", "Passed on to Stripe Checkout"],
        ["`prorationBehavior`", "`create_prorations`", "How changes in the middle of a period are billed"],
        ["`onDelete`", "`cancel`", "What happens in Stripe when an account goes: or `delete-customer`, `keep`"],
      ],
    },
    { type: "h2", text: "Good to know" },
    {
      type: "list",
      items: [
        "One free trial per customer. Someone can still get a second one with another account.",
        "With `seats: \"members\"`, the quantity follows an organization's members.",
        "Run `auth.api.syncStripe()` once a day from a scheduled job. It puts right what a lost webhook left wrong.",
        "Deleting an account ends its subscriptions first. If Stripe can't be reached, the deletion stops, so nobody keeps paying for a deleted account.",
      ],
    },
  ],
};
