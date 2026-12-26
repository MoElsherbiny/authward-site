// The small part of the library's types that the /demo page uses. The full types ship
// with the packages; this file only describes the bundled copy in authward.js.

export interface PlaygroundCall {
  readonly body?: unknown;
  readonly headers?: Headers;
}

export interface PlaygroundAuth {
  readonly api: Record<string, (input?: PlaygroundCall) => Promise<unknown>>;
}

export interface PlaygroundEvent {
  readonly type: string;
  readonly detail?: Record<string, unknown>;
}

export interface PlaygroundHookContext {
  readonly responseHeaders: Headers;
}

export function createAuth(options: Record<string, unknown>): PlaygroundAuth;
export function memoryAdapter(): unknown;
export function twoFactor(options: { method: "email-otp"; otp: { sendCode: (input: { code: string }) => void } }): unknown;
export function trustedDevices(): unknown;
export function riskChecks(options: { geo: (input: { ipAddress: string }) => PlaygroundPlace | null }): unknown;

export interface PlaygroundPlace {
  readonly country: string;
  readonly latitude: number;
  readonly longitude: number;
}
