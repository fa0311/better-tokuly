import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClient } from "@tanstack/query-core";
import { create, geo } from "@tokuly/api";
import { expect, it, vi } from "vitest";
import { mapKeys } from "./keys";
import { createShare, liveSharesQuery, revokeShare, runningShares } from "./shares";

const share = (id: string, expiresAt = 2_000) =>
  create(geo.LiveShareSchema, { id, expiresAt: timestampFromMs(expiresAt) });

it("lists the links that still work", () => {
  expect(runningShares([share("a", 1_000), share("b")], 1_000).map(({ id }) => id)).toEqual(["b"]);
  expect(runningShares(undefined, 0)).toEqual([]);
});

it("takes a revoked link off the list, and leaves it there when that is refused", async () => {
  const queryClient = new QueryClient();
  queryClient.setQueryData(mapKeys.shares, [share("a"), share("b")]);
  const refuse = async () => Promise.reject(new Error("offline"));
  await expect(
    revokeShare(queryClient, () => ({ revokeLiveShare: refuse }) as never, "a"),
  ).rejects.toThrow();
  expect(queryClient.getQueryData<geo.LiveShare[]>(mapKeys.shares)).toHaveLength(2);
  const revoke = async () => create(geo.RevokeLiveShareResponseSchema);
  await revokeShare(queryClient, () => ({ revokeLiveShare: revoke }) as never, "a");
  expect(queryClient.getQueryData<geo.LiveShare[]>(mapKeys.shares)?.map(({ id }) => id)).toEqual([
    "b",
  ]);
});

it("makes a link with its memo trimmed", async () => {
  const make = vi.fn(async (_request: unknown) =>
    create(geo.CreateLiveShareResponseSchema, { share: share("a") }),
  );
  const made = await createShare(new QueryClient(), () => ({ createLiveShare: make }) as never, {
    seconds: 900,
    label: " 駅まで ",
  });
  expect(make).toHaveBeenCalledWith({ durationSeconds: 900, label: "駅まで" });
  expect(made?.id).toBe("a");
});

it("reads the caller's links", async () => {
  const list = async () => create(geo.ListLiveSharesResponseSchema, { shares: [share("a")] });
  const shares = await new QueryClient().fetchQuery(
    liveSharesQuery(() => ({ listLiveShares: list }) as never),
  );
  expect(shares.map(({ id }) => id)).toEqual(["a"]);
});
