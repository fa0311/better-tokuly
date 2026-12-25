import { QueryClient } from "@tanstack/query-core";
import { common, create, feed } from "@tokuly/api";
import { expect, it, vi } from "vitest";
import type { Happening } from "./model";
import { mapLookQuery, tellOpened, unseenOf } from "./unseen";

const NONE: ReadonlySet<string> = new Set();
const LOOK = { since: 20, opened: NONE };
const thing = (id: string, userId: string, startedAt: number, more: Partial<Happening> = {}) =>
  ({
    id,
    kind: "post",
    user: create(common.UserSummarySchema, { id: userId }),
    at: "pin",
    startedAt,
    path: "",
    emoji: "📝",
    title: "",
    ...more,
  }) satisfies Happening;

it("marks what friends did since the last look, until it is opened", () => {
  const shown = [
    thing("old", "aoi", 10),
    thing("new", "aoi", 30),
    thing("mine", "me", 30),
    thing("plan", "aoi", 30, { kind: "plan" }),
    { ...thing("event", "x", 30), user: undefined },
  ];
  expect([...unseenOf(shown, "me", LOOK, NONE, NONE)]).toEqual(["new"]);
  expect([...unseenOf(shown, "me", LOOK, new Set(["new"]), NONE)]).toEqual([]);
  const elsewhere = { since: 20, opened: new Set(["new"]) };
  expect([...unseenOf(shown, "me", elsewhere, NONE, NONE)]).toEqual([]);
});

it("marks nothing while it is not known when that was", () => {
  const shown = [thing("new", "aoi", 30)];
  expect(unseenOf(shown, "me", undefined, NONE, NONE).size).toBe(0);
  expect(unseenOf(shown, "me", null, NONE, NONE).size).toBe(0);
});

it("gives the same set back while nothing changed", () => {
  const shown = [thing("new", "aoi", 30)];
  const first = unseenOf(shown, "me", LOOK, NONE, NONE);
  expect(unseenOf([...shown], "me", LOOK, NONE, first)).toBe(first);
});

it("reads the server's word on the visit", async () => {
  const answer = create(feed.LookAtMapResponseSchema, {
    since: { seconds: 1_700_000_000n },
    opened: ["activity:1"],
  });
  const look = await new QueryClient().fetchQuery(
    mapLookQuery(() => ({ lookAtMap: async () => answer }) as never),
  );
  expect(look).toEqual({ since: 1_700_000_000_000, opened: new Set(["activity:1"]) });
});

it("tells the server what was opened, as many at a time as it takes", () => {
  const markOpenedOnMap = vi.fn(async () => ({}));
  const client = () => ({ markOpenedOnMap }) as never;
  tellOpened(client, []);
  expect(markOpenedOnMap).not.toHaveBeenCalled();
  tellOpened(
    client,
    Array.from({ length: 201 }, (_, at) => `activity:${at}`),
  );
  expect(markOpenedOnMap).toHaveBeenCalledTimes(2);
  expect(markOpenedOnMap).toHaveBeenLastCalledWith({ things: ["activity:200"] });
});
