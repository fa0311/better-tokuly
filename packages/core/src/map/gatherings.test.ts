import { QueryClient } from "@tanstack/query-core";
import { create, geo } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { mapKeys } from "./keys";
import { geoEventTold } from "./news";

const words = { t: (key: string) => key, nameOf: () => "" };

/** An app that holds what was read, `[reading, members]`, and is told more. */
function app(...held: [number, string][]) {
  const queryClient = new QueryClient();
  const gathering = ([readNumber, members]: [number, string]) =>
    create(geo.GatheringSchema, {
      id: "g",
      readNumber: BigInt(readNumber),
      members: [...members].map((id) => ({ user: { id } })),
    });
  const tell = (event: geo.GeoEvent["event"], goneReadNumber = 0n) =>
    geoEventTold(queryClient, create(geo.GeoEventSchema, { event, goneReadNumber }), "me", words);
  queryClient.setQueryData(mapKeys.gatherings, held.map(gathering));
  return {
    updated: (reading: number, members: string) =>
      tell({ case: "gatheringUpdated", value: gathering([reading, members]) }),
    ended: (reading: number) => tell({ case: "gatheringEndedId", value: "g" }, BigInt(reading)),
    shows: () =>
      (queryClient.getQueryData<geo.Gathering[]>(mapKeys.gatherings) ?? []).map(({ members }) =>
        members.map(({ user }) => user?.id).join(""),
      ),
  };
}

describe("two readings of a gathering whose pushes cross", () => {
  it("leave it where a later one gave it again before the end arrived", () => {
    const { updated, ended, shows } = app([1, "ab"]);
    updated(3, "ab");
    ended(2);
    expect(shows()).toEqual(["ab"]);
  });

  it("do not bring it back after a later one found it gone", () => {
    const { updated, ended, shows } = app([1, "ab"]);
    ended(3);
    updated(2, "abc");
    expect(shows()).toEqual([]);
    updated(4, "ab");
    expect(shows()).toEqual(["ab"]);
  });

  it("do not bring it back to an app that was not shown it", () => {
    const { updated, ended, shows } = app();
    ended(3);
    updated(2, "ab");
    expect(shows()).toEqual([]);
  });

  it("leave the members of the later one", () => {
    const { updated, shows } = app([1, "abc"]);
    updated(3, "ab");
    updated(2, "abc");
    expect(shows()).toEqual(["ab"]);
  });

  it("end it whenever it was read when the end names no reading", () => {
    const { ended, shows } = app([5, "ab"]);
    ended(0);
    expect(shows()).toEqual([]);
  });
});
