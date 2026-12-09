import { GraduationCap } from "lucide-react";
import type { SettingsSection } from "#/seams/settings";

/** The school's own settings, among the settings of each feature. */
export default {
  id: "school",
  group: "features",
  order: 57,
  to: "/school/settings",
  icon: GraduationCap,
  tint: "bg-lime text-[#17122b]",
  title: "settings:sections.school.title",
  hint: "settings:sections.school.hint",
} satisfies SettingsSection;
