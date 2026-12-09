import { MailQuestionMark } from "lucide-react";
import type { SettingsSection } from "#/seams/settings";

/** The question box's own settings, among the settings of each feature. */
export default {
  id: "ask",
  group: "features",
  order: 56,
  to: "/ask/settings",
  icon: MailQuestionMark,
  tint: "bg-sun text-[#17122b]",
  title: "settings:sections.ask.title",
  hint: "settings:sections.ask.hint",
} satisfies SettingsSection;
