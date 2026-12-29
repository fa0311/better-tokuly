import { drawn } from "@tokuly/core/icons";
import type { IconName } from "@tokuly/core/navigation";
import { NAV_ICON_SHAPES } from "@tokuly/core/navigation/icons";
import { createLucideIcon } from "lucide-react";

/** The icons `@tokuly/core/navigation` names, as components. */
export const NAV_ICONS = drawn(createLucideIcon, NAV_ICON_SHAPES);

export function NavIcon({ name, className }: { name: IconName; className?: string }) {
  const Icon = NAV_ICONS[name];
  return <Icon aria-hidden className={className} />;
}
