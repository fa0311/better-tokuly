import type { quest } from "@tokuly/api";
import type { TFunction } from "i18next";
import { tierKey } from "./model";
import { localized } from "./text";

/** A badge's name: its own with its tier, or "シークレット" while it is still a secret. `t` of the `quest` strings. */
export function badgeName(
  t: TFunction<"quest">,
  language: string,
  badge: quest.Badge | undefined,
): string {
  if (!badge) return "";
  const name = localized(badge.name, language);
  if (!name) return t("badges.secretName");
  const tier = tierKey(badge.tier);
  return tier ? t("badges.nameWithTier", { name, tier: t(`tiers.${tier}`) }) : name;
}
