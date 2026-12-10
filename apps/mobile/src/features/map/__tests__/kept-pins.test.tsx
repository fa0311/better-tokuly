import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react-native";
import { create, geo } from "@tokuly/api";
import { mapKeys } from "@tokuly/core/map";
import type { ReactNode } from "react";
import { testQueryClient } from "#/testing/query";
import { useMapSync } from "../data";
import { useLocations } from "../locations-store";

/** The server: a snapshot answers when the test lets it. */
let answer: (response: geo.ListFriendLocationsResponse) => void = () => {};
jest.mock("#/lib/api", () => ({
  api: () => ({
    service: () => ({
      listFriendLocations: () =>
        new Promise((resolve) => {
          answer = resolve;
        }),
    }),
  }),
}));
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({
    onFrame: () => () => {},
    onForeground: () => () => {},
    start: () => {},
  }),
}));

const pin = (userId: string, minute: number) =>
  create(geo.FriendLocationSchema, {
    userId,
    online: true,
    position: { lat: 35.68, lng: 139.76 },
    recordedAt: timestampFromMs(Date.UTC(2026, 10, 28, 12, minute)),
  });

let queryClient: QueryClient;
const sync = () =>
  renderHook(() => useMapSync(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });
const kept = () => queryClient.getQueryData<geo.FriendLocation[]>(mapKeys.lastPins);

beforeEach(() => {
  queryClient = testQueryClient();
  useLocations.getState().clear();
});

describe("friends' last pins", () => {
  it("are on the map before the server answers, then replaced by its snapshot", async () => {
    queryClient.setQueryData(mapKeys.lastPins, [pin("aoi", 0), pin("ren", 0)]);
    const { unmount } = await sync();
    // Where they were last seen, nobody online on the last run's word.
    expect(Object.keys(useLocations.getState().friends).sort()).toEqual(["aoi", "ren"]);
    expect(useLocations.getState().online).toEqual({});

    // The snapshot: ren stopped sharing meanwhile, aoi moved.
    await act(async () =>
      answer(create(geo.ListFriendLocationsResponseSchema, { locations: [pin("aoi", 30)] })),
    );
    expect(Object.keys(useLocations.getState().friends)).toEqual(["aoi"]);
    expect(kept()?.map((item) => item.userId)).toEqual(["aoi"]);
    expect(kept()?.[0]?.recordedAt).toEqual(pin("aoi", 30).recordedAt);

    // The account leaves: the map is emptied for the next one, what the device keeps is not.
    await unmount();
    expect(useLocations.getState().friends).toEqual({});
    expect(kept()?.map((item) => item.userId)).toEqual(["aoi"]);
  });

  it("lose someone who left the map", async () => {
    queryClient.setQueryData(mapKeys.lastPins, [pin("aoi", 0), pin("ren", 0)]);
    await sync();
    await act(async () => useLocations.getState().remove("ren"));
    expect(kept()?.map((item) => item.userId)).toEqual(["aoi"]);
  });
});
