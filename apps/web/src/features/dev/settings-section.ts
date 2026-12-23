import type { SettingsSection } from "#/seams/settings";

/** The rows of `/settings` that lead here: the applications with access, and the developer platform. */
export default [
  {
    id: "dev-authorized",
    to: "/developers/authorized",
  },
  {
    id: "dev",
    to: "/developers",
  },
] satisfies SettingsSection[];
