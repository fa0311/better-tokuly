import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClient } from "@tanstack/query-core";
import { create, geo } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { mapKeys } from "./keys";
import { geoEventTold } from "./news";
import { type ActiveSos, activeSosQuery, sosEnded, sosRuns, sosTold, sosUserIds } from "./sos";

const sos = (id: string, userId: string, minute: number, over = false) =>
  create(geo.SosSchema, {
    id,
    user: { id: userId },
    startedAt: timestampFromMs(minute * 60_000),
    resolvedAt: over ? timestampFromMs((minute + 1) * 60_000) : undefined,
  });
const running = (friends: geo.Sos[], mine?: geo.Sos) =>
  create(geo.GetActiveSosResponseSchema, { friends, mine });
const held = (queryClient: QueryClient) => {
  const data = queryClient.getQueryData<ActiveSos>(mapKeys.sos);
  return { mine: data?.mine?.id, friends: data?.friends.map(({ id }) => id) };
};

describe("the running SOS", () => {
  it("shows a pushed one although nothing could be read yet", () => {
    const queryClient = new QueryClient();
    sosTold(queryClient, sos("a", "aoi", 1), "me");
    expect(held(queryClient)).toEqual({ mine: undefined, friends: ["a"] });
  });

  it("keeps those shown in their places when another starts, whatever order the server answers in", async () => {
    const queryClient = new QueryClient();
    const getActiveSos = vi.fn(async () => running([sos("b", "mio", 2), sos("a", "aoi", 1)]));
    await queryClient.fetchQuery(activeSosQuery(() => ({ getActiveSos })));
    sosTold(queryClient, sos("c", "ren", 3), "me");
    expect(held(queryClient).friends).toEqual(["a", "b", "c"]);
  });

  it("tells the viewer's own from a friend's, and takes down what is over", () => {
    const queryClient = new QueryClient();
    sosTold(queryClient, sos("mine", "me", 1), "me");
    sosTold(queryClient, sos("a", "aoi", 2), "me");
    expect(held(queryClient)).toEqual({ mine: "mine", friends: ["a"] });
    expect(sosUserIds(queryClient.getQueryData(mapKeys.sos))).toEqual(new Set(["aoi"]));
    expect(sosRuns(queryClient.getQueryData(mapKeys.sos))).toBe(true);
    sosTold(queryClient, sos("a", "aoi", 2, true), "me");
    sosEnded(queryClient, "mine");
    expect(held(queryClient)).toEqual({ mine: undefined, friends: [] });
    expect(sosRuns(queryClient.getQueryData(mapKeys.sos))).toBe(false);
    expect(sosRuns(undefined)).toBe(false);
  });

  it("does not come back, nor sound its alarm, when the push that it runs arrives after its end", () => {
    const words = { t: (key: string) => key, nameOf: () => "" };
    const queryClient = new QueryClient();
    const push = (over: boolean) =>
      geoEventTold(
        queryClient,
        create(geo.GeoEventSchema, {
          event: { case: "sosUpdated", value: sos("a", "aoi", 1, over) },
        }),
        "me",
        words,
      )?.text;
    expect(push(true)).toBe("sos.friendResolved");
    expect(push(false)).toBeUndefined();
    expect(held(queryClient).friends).toEqual([]);
    // Ended by the viewer, whose own push is still on its way.
    sosTold(queryClient, sos("mine", "me", 1), "me");
    sosEnded(queryClient, "mine");
    sosTold(queryClient, sos("mine", "me", 1), "me");
    expect(held(queryClient).mine).toBeUndefined();
  });

  it("is not brought back by a read that was answered before it ended", async () => {
    const queryClient = new QueryClient();
    let answer: (value: ActiveSos) => void = () => {};
    const getActiveSos = () => new Promise<ActiveSos>((resolve) => (answer = resolve));
    const read = queryClient.fetchQuery(activeSosQuery(() => ({ getActiveSos })));
    await vi.waitFor(() => expect(queryClient.isFetching()).toBe(1));
    sosTold(queryClient, sos("a", "aoi", 1, true), "me");
    answer(running([sos("a", "aoi", 1)]));
    await read.catch(() => {});
    expect(held(queryClient).friends).toEqual([]);
  });
});
