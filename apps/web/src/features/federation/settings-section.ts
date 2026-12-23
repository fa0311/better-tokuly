import type { SettingsSection } from "#/seams/settings";

/** The row of `/settings` that leads to federation: the account on other servers. */
export default {
  id: "federation",
  to: "/settings/federation",
} satisfies SettingsSection;
