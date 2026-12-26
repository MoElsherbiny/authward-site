import type { DocPage } from "../types";

export const errorHandlingPage: DocPage = {
  slug: "guides/error-handling",
  title: "Error handling",
  description: "Handle AuthwardError on the server, { data, error } in the client, validation issues, 429 retryAfter and OAuth ?error= callbacks.",
  blocks: [
    { type: "p", text: "Every Authward error carries a stable machine-readable `code`, an HTTP `status` and a safe `message` that never leaks secrets, stack traces or whether an account exists. Branch on `code`, never on `message` text." },
    { type: "h2", text: "On the server (auth.api)" },
    { type: "p", text: "`auth.api` calls return data directly and throw `AuthwardError` on failure. Prefer `isAuthwardError(error)` from `@authward/core` over `instanceof` because it checks a cross-realm `Symbol.for(\"authward.error\")` brand." },
    {
      type: "code",
      lang: "ts",
      filename: "sign-in-route.ts",
      code: `import { AuthwardError, isAuthwardError } from "@authward/core";

try {
  await auth.api.signInEmail({
    body: { email, password },
    headers: request.headers,
    rateLimit: true,
  });
} catch (error) {
  if (!isAuthwardError(error)) throw error;

  switch (error.code) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return Response.json({ error: "Wrong email or password." }, { status: 401 });
    case "EMAIL_NOT_VERIFIED":
      return Response.json({ error: "Verify your email first." }, { status: 403 });
    case "TOO_MANY_REQUESTS":
      return Response.json({ error: "Too many attempts. Try again shortly." }, { status: 429 });
    default:
      return Response.json(error.toJSON(), { status: error.status });
  }
}`,
    },
    { type: "p", text: "Inside custom hooks or plugin endpoints, throw `new AuthwardError(\"FORBIDDEN\", { message: \"...\" })`. Any unexpected error is logged internally and converted to `500 INTERNAL_ERROR` without exposing its `cause` or stack." },
    { type: "h2", text: "In the browser (@authward/client)" },
    { type: "p", text: "Client calls never throw for HTTP failures; every method returns `{ data, error }`:" },
    {
      type: "code",
      lang: "ts",
      filename: "client-errors.ts",
      code: `import type { ClientError } from "@authward/client";

const { data, error } = await authClient.signIn.email({ email, password });

if (error) {
  handleAuthError(error);
} else if ("challenge" in data) {
  openSecondFactorStep(data);
} else {
  location.assign("/dashboard");
}

function handleAuthError(error: ClientError) {
  if (error.code === "NETWORK_ERROR") {
    showMessage("Cannot reach the server. Check your connection.");
    return;
  }
  if (error.code === "ABORTED") return;
  showMessage(error.message);
}`,
    },
    {
      type: "table",
      head: ["Field", "Type", "Meaning"],
      rows: [
        ["`code`", "`string`", "Stable code such as `INVALID_EMAIL_OR_PASSWORD`"],
        ["`status`", "`number`", "HTTP status, or `0` for network or abort errors"],
        ["`message`", "`string`", "Safe user-facing default message"],
        ["`issues`", "`readonly { path, message }[] \\| undefined`", "Field errors on `400 VALIDATION_ERROR`"],
        ["`retryAfter`", "`number \\| undefined`", "Seconds to wait parsed from `Retry-After` on `429`"],
      ],
    },
    { type: "p", text: "When a response does not come from Authward's JSON shape, the client sets `NETWORK_ERROR` (status `0`, offline/CORS/connection drop), `ABORTED` (status `0`, cancelled via `AbortSignal`), `UNKNOWN_ERROR` (non-JSON error status from a proxy) or `INVALID_RESPONSE` (invalid JSON on a 2xx response)." },
    { type: "h2", text: "Field validation (VALIDATION_ERROR)" },
    {
      type: "code",
      lang: "ts",
      code: `const { error } = await authClient.signUp.email({ name, email, password });

if (error?.code === "VALIDATION_ERROR" && error.issues) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    fieldErrors[field] ??= issue.message;
  }
  showFieldErrors(fieldErrors);
}`,
    },
    { type: "h2", text: "Rate limits and lockouts (429 retryAfter)" },
    { type: "p", text: "Rate limits and account lockout both respond `429 TOO_MANY_REQUESTS` with a `Retry-After` header, parsed into `error.retryAfter`:" },
    {
      type: "code",
      lang: "ts",
      code: `const { error } = await authClient.signIn.email({ email, password });

if (error?.code === "TOO_MANY_REQUESTS") {
  const seconds = error.retryAfter ?? 60;
  showMessage(\`Too many attempts. Wait \${seconds} seconds and try again.\`);
  disableSubmitFor(seconds);
}`,
    },
    { type: "p", text: "Completing a password reset clears an account lockout, so offer a reset link alongside the wait notice." },
    { type: "h2", text: "OAuth and email link ?error= callbacks" },
    { type: "p", text: "Redirect flows (social sign-in, SSO, SAML and email links) append `?error=<code_in_lower_case>` to `errorCallbackURL`, `callbackURL` or `/api/auth/error` — such as `access_denied`, `state_mismatch`, `account_not_linked`, `invalid_token`, `email_not_found` or `token_exchange_failed`." },
    { type: "callout", tone: "warn", text: "Never render `searchParams.get(\"error\")` directly in your UI. Look it up in a fixed map (or use `errorFromQuery` from `@authward/ui-core`) and fall back to a generic message so links cannot spoof text." },
    {
      type: "code",
      lang: "ts",
      code: `const OAUTH_ERRORS: Readonly<Record<string, string>> = {
  access_denied: "Sign-in was cancelled.",
  state_mismatch: "Your sign-in session expired. Please try again.",
  account_not_linked: "An account with that email exists. Sign in first, then link this provider.",
  invalid_token: "That link expired or was already used. Request a new one.",
};

export function readCallbackError(search: string): string | null {
  const raw = new URLSearchParams(search).get("error");
  if (!raw) return null;
  return OAUTH_ERRORS[raw.toLowerCase()] ?? "Sign-in could not be completed. Please try again.";
}`,
    },
    { type: "p", text: "The [prebuilt screens](/docs/ui/components) translate every error code into six languages automatically, and [Errors](/docs/reference/errors) lists every code with its HTTP status." },
  ],
};
