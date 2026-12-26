import type { PlaygroundAuth, PlaygroundEvent, PlaygroundHookContext, PlaygroundPlace } from "@/lib/playground/authward";
import { demoUser } from "./flow";

/** Where a sign-in comes from. The addresses are documentation-only test ranges. */
export type Device = { readonly ip: string; readonly ua: string };

export type SignInResult =
  | { readonly kind: "allowed" }
  | { readonly kind: "challenge" }
  | { readonly kind: "blocked" }
  | { readonly kind: "wrong-password" };

export type VerifyResult = "ok" | "wrong" | "locked";

export type LiveSession = { readonly id: string; readonly device: string; readonly place: string; readonly current: boolean };

export const home: Device = { ip: "192.0.2.10", ua: "Chrome on macOS" };

const places: Record<string, PlaygroundPlace & { readonly label: string }> = {
  "192.0.2.10": { country: "EG", latitude: 30.04, longitude: 31.24, label: "Cairo, EG" },
  "198.51.100.20": { country: "CA", latitude: 43.65, longitude: -79.38, label: "Toronto, CA" },
};

export function placeOf(ip: string): string {
  return places[ip]?.label ?? "Unknown";
}

function randomSecret(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes));
}

/** Cookies the library set, kept here because a browser hides `Set-Cookie` from page code. */
class CookieJar {
  private readonly cookies = new Map<string, string>();

  take(headers: Headers): void {
    for (const line of headers.getSetCookie()) {
      const [pair = ""] = line.split(";");
      const at = pair.indexOf("=");
      const name = pair.slice(0, at);
      const value = pair.slice(at + 1);
      if (value === "" || /max-age=0/i.test(line)) this.cookies.delete(name);
      else this.cookies.set(name, value);
    }
  }

  header(): string {
    return [...this.cookies].map(([name, value]) => `${name}=${value}`).join("; ");
  }

  clear(): void {
    this.cookies.clear();
  }

  /** Clears session and challenge cookies while preserving device-trust cookies. */
  clearSession(): void {
    for (const name of [...this.cookies.keys()]) {
      if (/(?:session_token|session_data|sign_in_challenge)$/.test(name)) {
        this.cookies.delete(name);
      }
    }
  }
}

function errorCode(error: unknown): string {
  return typeof error === "object" && error !== null && "code" in error ? String(error.code) : "UNKNOWN";
}

function deviceKey(device: Device): string {
  return `${device.ip}|${device.ua}`;
}

/**
 * A real Authward instance running in the browser: the memory adapter, two-factor by
 * email code, trusted devices and risk checks. Nothing leaves the page.
 */
export class Engine {
  private readonly jars = new Map<string, CookieJar>();
  private activeJar: CookieJar | null = null;
  private code = "";
  private constructor(private readonly auth: PlaygroundAuth) {}

  static async start(onEvent: (event: PlaygroundEvent) => void): Promise<Engine> {
    const lib = await import("@/lib/playground/authward");
    let engine: Engine | undefined;
    const auth = lib.createAuth({
      secret: randomSecret(),
      baseURL: "https://acme.example",
      database: lib.memoryAdapter(),
      emailAndPassword: { enabled: true },
      advanced: { ipAddressHeaders: ["x-playground-ip"] },
      logger: { level: "error" },
      onEvent,
      hooks: { after: (ctx: PlaygroundHookContext) => engine?.activeJar?.take(ctx.responseHeaders) },
      plugins: [
        lib.twoFactor({ method: "email-otp", otp: { sendCode: ({ code }) => engine?.remember(code) } }),
        lib.trustedDevices(),
        lib.riskChecks({ geo: ({ ipAddress }) => places[ipAddress] ?? null }),
      ],
    });
    engine = new Engine(auth);
    await engine.seed();
    return engine;
  }

  /** The code the library just emailed, shown in the page's pretend inbox. */
  get lastCode(): string {
    return this.code;
  }

  private remember(code: string): void {
    this.code = code;
  }

  private jarFor(device: Device): CookieJar {
    const key = deviceKey(device);
    let jar = this.jars.get(key);
    if (!jar) {
      jar = new CookieJar();
      this.jars.set(key, jar);
    }
    return jar;
  }

  private async call(name: string, device: Device, body?: unknown): Promise<unknown> {
    const jar = this.jarFor(device);
    const headers = new Headers({ "x-playground-ip": device.ip, "user-agent": device.ua });
    const cookie = jar.header();
    if (cookie) headers.set("cookie", cookie);
    const endpoint = this.auth.api[name];
    if (!endpoint) throw new Error(`The playground has no ${name} endpoint.`);
    this.activeJar = jar;
    try {
      return await endpoint(body === undefined ? { headers } : { body, headers });
    } finally {
      this.activeJar = null;
    }
  }

  /**
   * Seeds the account with a verified, trusted home laptop session in Cairo.
   * Keeping the home session in the DB lets SessionsStep demonstrate revoking
   * another device, while keeping only home's device-trust cookies lets
   * Scenario 1 ("Usual laptop, at home") sign in cleanly without a challenge.
   */
  private async seed(): Promise<void> {
    await this.call("signUpEmail", home, { ...demoUser });
    await this.call("signOut", home);
    this.jarFor(home).clear();
    const res = await this.call("signInEmail", home, { email: demoUser.email, password: demoUser.password });
    if (typeof res === "object" && res !== null && "challenge" in res && this.code) {
      await this.call("verifyTwoFactor", home, { code: this.code, trustDevice: true });
    }
    this.code = "";
    this.jarFor(home).clearSession();
  }

  async signIn(device: Device, email: string, password: string): Promise<SignInResult> {
    try {
      const result = await this.call("signInEmail", device, { email, password });
      const challenged = typeof result === "object" && result !== null && "challenge" in result;
      return { kind: challenged ? "challenge" : "allowed" };
    } catch (error) {
      return { kind: errorCode(error) === "SIGN_IN_BLOCKED" ? "blocked" : "wrong-password" };
    }
  }

  async verify(device: Device, code: string, trustDevice: boolean): Promise<VerifyResult> {
    try {
      await this.call("verifyTwoFactor", device, { code, trustDevice });
      return "ok";
    } catch (error) {
      return errorCode(error) === "INVALID_TWO_FACTOR_CODE" ? "wrong" : "locked";
    }
  }

  async sessions(device: Device): Promise<LiveSession[]> {
    const current = (await this.call("getSession", device)) as { session?: { id: string } } | null;
    const list = (await this.call("listSessions", device)) as Array<{ id: string; userAgent?: string; ipAddress?: string }>;
    return list.map((s) => ({
      id: s.id,
      device: s.userAgent ?? "Unknown device",
      place: placeOf(s.ipAddress ?? ""),
      current: s.id === current?.session?.id,
    }));
  }

  async revoke(device: Device, sessionId: string): Promise<void> {
    await this.call("revokeSession", device, { sessionId });
  }

  async signOut(device: Device): Promise<void> {
    await this.call("signOut", device);
    this.jarFor(device).clearSession();
  }
}
