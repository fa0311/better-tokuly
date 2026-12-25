import type { SettingsSection } from "#/seams/settings";

export default [
  /** The account on other servers. */
  { id: "federation", to: "/settings/federation" },
  /** Its move to another account, or of another one to it. */
  { id: "move", to: "/settings/move" },
] satisfies SettingsSection[];
