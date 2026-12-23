import type { SettingsSection } from "#/seams/settings";

/** The staff console, for staff only: the last row of "about this app". */
export default {
  id: "admin",
  to: "/admin",
} satisfies SettingsSection;
