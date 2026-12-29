import { create, quest } from "@tokuly/api";
import { expect, it } from "vitest";
import { badgeName } from "./badge";

const t = ((key: string, values?: { name: string; tier: string }) =>
  values ? `${values.name}/${values.tier}` : key) as never;

it("names a badge with its tier, and keeps a secret one's name", () => {
  const badge = (init: object) => create(quest.BadgeSchema, init);
  const name = { ja: "はやおき", en: "Early bird" };
  expect(badgeName(t, "ja", badge({ name }))).toBe("はやおき");
  expect(badgeName(t, "en", badge({ name, tier: quest.BadgeTier.GOLD }))).toBe(
    "Early bird/tiers.gold",
  );
  expect(badgeName(t, "ja", badge({}))).toBe("badges.secretName");
  expect(badgeName(t, "ja", undefined)).toBe("");
});
