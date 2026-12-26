import type { DocPage } from "../types";

export const uiGalleryPage: DocPage = {
  slug: "ui/gallery",
  title: "Component gallery",
  description: "The React screens of Authward's prebuilt UI, shown in light, dark and Arabic right-to-left, with the code to add it to your app.",
  blocks: [
    { type: "p", text: "Each screen below is rendered by `@authward/react-ui` itself. Switch between light, dark and Arabic to see how it adapts, hover or tab through a preview to see its focus and hover states, then copy the code. Every screen needs an `AuthUIProvider` around it, set up once as shown in [Prebuilt UI](/docs/ui/components). The Vue, Solid, Svelte and Angular kits render the same markup, so these previews match them too." },
    { type: "callout", tone: "note", text: "The previews use sample data, such as a few sessions and members. In your app, each screen loads its own data from your Authward server through the client you pass to `AuthUIProvider`." },
    { type: "h2", text: "Sign in" },
    { type: "p", text: "Screens for people who are signed out: passwords, magic links, email codes, resets and verification." },
    { type: "gallery", group: "Sign in" },
    { type: "h2", text: "Account" },
    { type: "p", text: "Settings for a signed-in person: profile, email, password, two-step verification, passkeys, devices, linked accounts, API keys and deleting the account." },
    { type: "gallery", group: "Account" },
    { type: "h2", text: "Organizations" },
    { type: "p", text: "Switching, creating and managing organizations, and accepting an invitation." },
    { type: "gallery", group: "Organizations" },
    { type: "h2", text: "Use a whole page instead" },
    { type: "p", text: "To get every screen at once under one route, such as `/auth/sign-in` and `/auth/account`, use `AuthPage` with `resolveAuthPage`. See [Hosted pages](/docs/ui/components#hosted-pages)." },
  ],
};
