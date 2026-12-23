import type { SettingsSection } from "#/seams/settings";

/** The row of `/settings` that leads to the quest settings: rankings, profile, streak reminders. */
export default {
  id: "quest",
  to: "/quest/settings",
} satisfies SettingsSection;
