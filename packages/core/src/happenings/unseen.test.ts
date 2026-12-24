import { QueryClient } from "@tanstack/query-core";
import { common, create, feed } from "@tokuly/api";
import { expect, it } from "vitest";
import type { Happening } from "./model";
import { mapLookQuery, unseenOf } from "./unseen";

const NONE: ReadonlySet<string> = new Set();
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
  expect([...unseenOf(shown, "me", 20, NONE, NONE)]).toEqual(["new"]);
  expect([...unseenOf(shown, "me", 20, new Set(["new"]), NONE)]).toEqual([]);
});

it("marks nothing while it is not known when that was", () => {
  const shown = [thing("new", "aoi", 30)];
  expect(unseenOf(shown, "me", undefined, NONE, NONE).size).toBe(0);
  expect(unseenOf(shown, "me", null, NONE, NONE).size).toBe(0);
});

it("gives the same set back while nothing changed", () => {
  const shown = [thing("new", "aoi", 30)];
  const first = unseenOf(shown, "me", 20, NONE, NONE);
  expect(unseenOf([...shown], "me", 20, NONE, first)).toBe(first);
});

it("reads the server's time", async () => {
  const answer = create(feed.LookAtMapResponseSchema, { since: { seconds: 1_700_000_000n } });
  const since = await new QueryClient().fetchQuery(
    mapLookQuery(() => ({ lookAtMap: async () => answer }) as never),
  );
  expect(since).toBe(1_700_000_000_000);
});
