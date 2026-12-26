import type { DocPage } from "../types";
import { installTabs } from "../helpers";

const setup = `import type { ApplicationConfig } from "@angular/core";
import { provideHttpClient, withInterceptors } from "@angular/common/http";
import { provideRouter } from "@angular/router";
import { authInterceptor, provideAuthward } from "@authward/angular";
import { createAuthClient } from "@authward/client";
import type { auth } from "../server/auth"; // type-only
import { routes } from "./app.routes";

export const authClient = createAuthClient<typeof auth>();

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideAuthward({ client: authClient }),
  ],
};`;

const component = `import { Component } from "@angular/core";
import { RouterLink } from "@angular/router";
import { injectSession } from "@authward/angular";
import type { auth } from "../server/auth";

@Component({
  selector: "app-header",
  imports: [RouterLink],
  template: \`
    @if (session().data; as current) {
      <p>Signed in as {{ current.user.email }}</p>
    } @else if (!session().isPending) {
      <a routerLink="/sign-in">Sign in</a>
    }
  \`,
})
export class Header {
  readonly session = injectSession<typeof auth>();
}`;

const routes = `import type { Routes } from "@angular/router";
import { requireGuest, requireSession } from "@authward/angular";

export const routes: Routes = [
  { path: "sign-in", component: SignIn, canActivate: [requireGuest()] },
  { path: "account", component: Account, canActivate: [requireSession()] },
  { path: "admin", canMatch: [requireSession()], loadChildren: () => import("./admin") },
];`;

const ssr = `provideAuthward({
  createClient: ({ cookie }) =>
    createAuthClient<typeof auth>({
      baseURL: "https://example.com",
      ...(cookie ? { headers: { cookie } } : {}),
    }),
});`;

const signIn = `import { Component, inject, signal } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { authClient } from "./app.config";

@Component({
  selector: "app-sign-in",
  template: \`
    <form (submit)="signIn($event, email.value, password.value)">
      <input #email type="email" aria-label="Email" autocomplete="username" />
      <input #password type="password" aria-label="Password" autocomplete="current-password" />
      <button>Sign in</button>
      <p role="alert">{{ message() }}</p>
    </form>
  \`,
})
export class SignIn {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly message = signal("");

  async signIn(event: Event, email: string, password: string) {
    event.preventDefault();
    const { error } = await authClient.signIn.email({ email, password });
    if (error) return this.message.set(error.message);
    const target = this.route.snapshot.queryParamMap.get("redirectTo") ?? "/";
    await this.router.navigateByUrl(/^\\/(?![/\\\\])/.test(target) ? target : "/");
  }
}`;

export const angular: DocPage = {
  slug: "integrations/angular",
  title: "Angular",
  description: "A provider, the session as a signal, route guards and an HttpClient interceptor, with server rendering.",
  blocks: [
    installTabs("@authward/angular @authward/client"),
    { type: "p", text: "This is the browser side of an Angular 20 to 22 app, with or without zone.js. The auth routes run on your server, through any [server integration](/docs/integrations/compatibility). When the server is on another origin, give the client its `baseURL` and set up [CORS](/docs/concepts/client#a-server-on-another-origin)." },
    { type: "h2", text: "Setup" },
    { type: "code", lang: "ts", filename: "app.config.ts", code: setup },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`client`", "required", "The client, shared by the whole app."],
        ["`createClient`", "none", "Makes a client per page request instead, for server rendering."],
        ["`signInPath`", "`/sign-in`", "Where `requireSession` sends people who are signed out."],
        ["`homePath`", "`/`", "Where `requireGuest` sends people who are signed in."],
        ["`credentialOrigins`", "none", "Other origins that get the user's cookies from `HttpClient`."],
      ],
    },
    { type: "h2", text: "The session" },
    { type: "code", lang: "ts", filename: "header.ts", code: component },
    { type: "p", text: "`injectSession()` returns a read-only signal of `{ data, error, isPending, isRefetching }`. It updates after sign-in and sign-out in every open tab, and stops listening when the component is destroyed." },
    { type: "h2", text: "Guards" },
    { type: "code", lang: "ts", filename: "app.routes.ts", code: routes },
    {
      type: "list",
      items: [
        "`requireSession()` sends signed-out people to the sign-in page with `?redirectTo=` set to the page they asked for.",
        "A session that fails to load counts as signed out.",
        "`requireGuest()` sends signed-in people away from sign-in and sign-up pages.",
        "Both work as `canActivate`, `canActivateChild` and `canMatch`, and take `{ redirectTo }`.",
      ],
    },
    { type: "callout", tone: "warn", text: "Guards decide what the page shows. Your server still checks the session on every request that reads or changes data. When the sign-in page reads `redirectTo`, follow only values that start with a single `/`." },
    { type: "h2", text: "A sign-in page" },
    { type: "code", lang: "ts", filename: "sign-in.ts", code: signIn },
    { type: "p", text: "To skip building forms, use the [Angular screens](/docs/ui/components)." },
    { type: "h2", text: "HTTP interceptor" },
    { type: "p", text: "`authInterceptor` sends the user's cookies with `HttpClient` requests to your own origin and to the origins in `credentialOrigins`, and to nothing else, so cookies never reach a third party." },
    { type: "h2", text: "Server rendering" },
    { type: "p", text: "With `@angular/ssr`, use `createClient`. It runs once per page request with that request's `Cookie` header, so guards and `injectSession()` see the right person on the server. The client is stopped when the render ends." },
    { type: "code", lang: "ts", filename: "app.config.server.ts", code: ssr },
    { type: "p", text: "While rendering, the interceptor also copies the page's `Cookie` header onto requests to your own origin and to `credentialOrigins`. In the browser, the session loads again after hydration." },
  ],
};
