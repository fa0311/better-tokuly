import { create, social } from "@tokuly/api";
import { expect, it } from "vitest";
import { circleChoice, circlesQuery, customCirclesQuery } from "./circles";

it("never swaps a deleted circle for another one", () => {
  expect(circleChoice("", ["a", "b"])).toEqual({ autoPick: "a", selected: "", missing: false });
  expect(circleChoice("b", ["a", "b"])).toEqual({
    autoPick: undefined,
    selected: "b",
    missing: false,
  });
  expect(circleChoice("gone", ["a", "b"])).toEqual({
    autoPick: undefined,
    selected: "",
    missing: true,
  });
  expect(circleChoice("gone", undefined)).toEqual({ selected: "gone", missing: false });
});

it("looks for the lists to post to in the one read of all circles", () => {
  const client = () => ({}) as never;
  const all = circlesQuery(client);
  const custom = customCirclesQuery(client);
  expect(custom.queryKey).toEqual(all.queryKey);
  const { CLOSE_FRIENDS, CUSTOM } = social.CircleKind;
  const circles = [CLOSE_FRIENDS, CUSTOM].map((kind) =>
    create(social.CircleSchema, { id: String(kind), kind }),
  );
  expect(custom.select(circles)).toEqual([circles[1]]);
});
