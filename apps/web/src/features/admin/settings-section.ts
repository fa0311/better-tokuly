import { ShieldCheck } from "lucide-react";
import type { SettingsSection } from "#/seams/settings";
import { useStaffAccess } from "./roles";

/** The staff console, for staff only: the last row of "about this app". */
export default {
  id: "admin",
  group: "about",
  order: 100,
  to: "/admin",
  icon: ShieldCheck,
  tint: "bg-coral text-[#17122b]",
  title: "settings:sections.admin.title",
  hint: "settings:sections.admin.hint",
  useHidden: () => !useStaffAccess().staff,
} satisfies SettingsSection;
