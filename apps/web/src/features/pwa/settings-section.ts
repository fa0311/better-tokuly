import type { SettingsSection } from "#/seams/settings";

/** The row of `/settings` that leads to "use as an app". */
export default {
  id: "app",
  to: "/pwa",
} satisfies SettingsSection;
