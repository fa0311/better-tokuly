import type { AudioRoute } from "./audio-route";

export const ROUTES: readonly AudioRoute[] = ["speaker", "earpiece", "headset", "bluetooth"];

const KINDS: Partial<Record<string, AudioRoute>> = {
  Speaker: "speaker",
  Phone: "earpiece",
  Headset: "headset",
  Bluetooth: "bluetooth",
};

/** CallKeep's name for a route, in the app's. */
export const kindOf = (type: string | undefined): AudioRoute | null => KINDS[type ?? ""] ?? null;

/**
 * The route the system plays on, among CallKeep's. It marks none for headphones it does not list:
 * those on USB (Android), those without a microphone (iOS).
 */
export function inUseOf(system: { type: string; selected?: boolean }[]): AudioRoute | null {
  const selected = system.find((route) => route.selected);
  return selected ? kindOf(selected.type) : "headset";
}
