import { create, identity } from "@tokuly/api";
import { expect, it } from "vitest";
import { schoolLines } from "./profile";

const card = (kind: string, order: number, data: Record<string, string> = {}, path = "/school") =>
  create(identity.ProfileCardSchema, { kind, order, data, path });

it("has the school's cards alone, in their order, with a cup for who rests", () => {
  const lines = schoolLines(
    [
      card("school.now", 2),
      card("quest.level", 0),
      card("school.studying", 1, { resting: "true" }),
    ],
    false,
  );
  expect(lines.map(({ emoji }) => emoji)).toEqual(["☕", "🏫"]);
});

it("leads to where the viewer has something: not to a friend's 勉強中 without a room", () => {
  const leads = (given: identity.ProfileCard, isSelf: boolean) =>
    schoolLines([given], isSelf)[0]?.leads;
  expect(leads(card("school.studying", 1), false)).toBe(false);
  expect(leads(card("school.studying", 1), true)).toBe(true);
  expect(leads(card("school.studying", 1, { room_id: "r" }), false)).toBe(true);
  expect(leads(card("school.now", 1), false)).toBe(true);
  expect(leads(card("school.now", 1, {}, ""), true)).toBe(false);
});
