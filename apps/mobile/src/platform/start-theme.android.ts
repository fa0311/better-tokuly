import { requireOptionalNativeModule } from "expo";

// A build from before it has a module that only listens (`modules/tokuly-appearance`).
const native = requireOptionalNativeModule<{ startIn?(theme: "light" | "dark" | null): void }>(
  "TokulyAppearance",
);

/** The theme the next starts of the app open in, from the splash on; null: the device's. */
export function startIn(theme: "light" | "dark" | null) {
  native?.startIn?.(theme);
}
