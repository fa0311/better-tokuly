import { QueryClient } from "@tanstack/query-core";
import { create, social } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { dropFollowRequest, followTabs, isKnownReason } from "./follow-lists";
import { followKeys } from "./keys";

describe("someone's follow lists", () => {
  it("leave out, on the viewer's own page, who of those they follow follows them", () => {
    expect(followTabs(false)).toEqual(["followers", "following", "mutuals", "known-followers"]);
    expect(followTabs(true)).toEqual(["followers", "following", "mutuals"]);
  });

  it("are suggested only for reasons there are words for", () => {
    expect(isKnownReason("FOLLOWS_YOU")).toBe(true);
    expect(isKnownReason("SOMETHING_NEW")).toBe(false);
  });

  it("lose an answered request at once, from its own list alone", () => {
    const queryClient = new QueryClient();
    const { INCOMING, OUTGOING } = social.FollowRequestDirection;
    const page = () =>
      create(social.ListFollowRequestsResponseSchema, { requests: [{ id: "r1" }, { id: "r2" }] });
    for (const direction of [INCOMING, OUTGOING])
      queryClient.setQueryData(followKeys.requestList(direction), {
        pages: [page()],
        pageParams: [""],
      });
    dropFollowRequest(queryClient, INCOMING, "r1");
    const ids = (direction: social.FollowRequestDirection) =>
      queryClient
        .getQueryData<{ pages: social.ListFollowRequestsResponse[] }>(
          followKeys.requestList(direction),
        )
        ?.pages.flatMap(({ requests }) => requests.map(({ id }) => id));
    expect(ids(INCOMING)).toEqual(["r2"]);
    expect(ids(OUTGOING)).toEqual(["r1", "r2"]);
    dropFollowRequest(new QueryClient(), INCOMING, "r1");
  });
});
