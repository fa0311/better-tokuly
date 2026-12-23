import type { SettingsSection } from "#/seams/settings";

/** The row of `/settings` that turns the deck on: only where there is room for it. */
export default {
  id: "deck",
  to: "/settings/deck",
} satisfies SettingsSection;
