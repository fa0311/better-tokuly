import type { SettingsSection } from "#/seams/settings";

/** The row of `/settings` that leads to the notification settings. */
export default {
  id: "notifications",
  to: "/notifications/settings",
} satisfies SettingsSection;
