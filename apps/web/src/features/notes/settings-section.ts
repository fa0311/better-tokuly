import type { SettingsSection } from "#/seams/settings";

/** The row of `/settings` that leads to the notes mutes: muted words and hidden renotes. */
export default {
  id: "notes-mutes",
  to: "/settings/notes",
} satisfies SettingsSection;
