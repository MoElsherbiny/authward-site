import { home, type Device } from "./engine";

export type Scenario = {
  id: string;
  label: string;
  device: Device;
  /** What the case shows, in a line under the picker. */
  hint: string;
};

export const scenarios: Scenario[] = [
  {
    id: "trusted",
    label: "Usual laptop, at home",
    device: home,
    hint: "The laptop that signed in a moment ago, from the same city.",
  },
  {
    id: "new-device",
    label: "New phone, same city",
    device: { ip: "192.0.2.10", ua: "Safari on iPhone" },
    hint: "A device the account has never used, so the library asks for an email code.",
  },
  {
    id: "travel",
    label: "Far away, moments later",
    device: { ip: "198.51.100.20", ua: "Firefox on Windows" },
    hint: "Toronto, seconds after a Cairo sign-in. No one travels that fast.",
  },
];
