import type { SettingsSection } from "#/seams/settings";

/** The row of `/settings` that leads to the AI assistant's settings: provider, own keys. */
export default {
  id: "chat-ai",
  to: "/settings/chat-ai",
} satisfies SettingsSection;
