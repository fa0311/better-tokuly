import type { SettingsSection } from "#/seams/settings";

/** The row of `/settings` that leads to the reaction settings: custom and sensitive emoji on one's own posts. */
export default {
  id: "reactions",
  to: "/settings/reactions",
} satisfies SettingsSection;
