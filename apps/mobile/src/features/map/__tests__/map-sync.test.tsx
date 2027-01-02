import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react-native";
import { create, geo, social } from "@tokuly/api";
import { mapKeys } from "@tokuly/core/map";
import type { ReactNode } from "react";
import { toast } from "#/components/toast";
import { openHref } from "#/features/navigation/tabs-under";
import { testQueryClient } from "#/testing/query";
import { useMapSync } from "../data";
import { useLocations } from "../locations-store";

/** The server: each snapshot answers when the test lets it. */
const mockAnswers: ((response: geo.ListFriendLocationsResponse) => void)[] = [];
jest.mock("#/lib/api", () => ({
  api: () => ({
    service: () => ({
      listFriendLocations: () => new Promise((resolve) => mockAnswers.push(resolve)),
    }),
  }),
}));
const mockListeners = new Set<(frame: unknown) => void>();
jest.mock("#/features/navigation/tabs-under", () => ({ openHref: jest.fn() }));
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({
    connectionStatus: "connected",
    onFrame: (listener: (frame: unknown) => void) => {
      mockListeners.add(listener);
      return () => mockListeners.delete(listener);
    },
    onForeground: () => () => {},
    start: () => {},
  }),
}));

const pin = (userId: string) =>
  create(geo.FriendLocationSchema, {
    userId,
    online: true,
    position: { lat: 35.68, lng: 139.76 },
    recordedAt: timestampFromMs(Date.UTC(2026, 10, 28, 12)),
  });
const pushed = (event: geo.GeoEvent["event"], removalSequence = 0n, locationReadSequence = 0n) =>
  act(async () => {
    const value = create(geo.GeoEventSchema, { event, removalSequence, locationReadSequence });
    for (const listener of mockListeners) listener({ topic: "", body: { case: "geo", value } });
    // The store puts what arrives together on the map with the next frame.
    await new Promise((resolve) => setTimeout(resolve, 40));
  });
const answered = (locations: geo.FriendLocation[]) =>
  act(async () =>
    mockAnswers.shift()?.(create(geo.ListFriendLocationsResponseSchema, { locations })),
  );
const there = () => Object.keys(useLocations.getState().friends).sort();

let queryClient: QueryClient;
beforeEach(() => {
  mockAnswers.length = 0;
  mockListeners.clear();
  queryClient = testQueryClient();
  queryClient.setQueryData(mapKeys.friends, [create(social.FriendSchema, { user: { id: "aoi" } })]);
});

it("an open map shows a friend who starts sharing, whenever its snapshot answers", async () => {
  const { unmount } = await renderHook(() => useMapSync(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });
  await pushed({ case: "location", value: pin("aoi") });
  expect(there()).toEqual(["aoi"]);
  // Read before the friend began to share.
  await answered([]);
  expect(there()).toEqual(["aoi"]);

  // A new friend's pin is pushed: nothing is read for it.
  await pushed({ case: "location", value: pin("ren") }, 1n);
  expect(there()).toEqual(["aoi", "ren"]);
  await act(async () => {
    queryClient.setQueryData(mapKeys.friends, [
      create(social.FriendSchema, { user: { id: "aoi" } }),
      create(social.FriendSchema, { user: { id: "ren" } }),
    ]);
  });
  expect(mockAnswers).toHaveLength(0);

  await pushed({ case: "locationRemovedUserId", value: "aoi" }, 2n);
  expect(there()).toEqual(["ren"]);
  // Read before the removal, and overtaken by it.
  await pushed({ case: "location", value: pin("aoi") }, 0n, 1n);
  expect(there()).toEqual(["ren"]);
  await unmount();
});

it("a friend's SOS is said with their message and the way to them", async () => {
  const { unmount } = await renderHook(() => useMapSync(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });
  const shown = jest.spyOn(toast, "error");
  await pushed({
    case: "sosUpdated",
    value: create(geo.SosSchema, {
      id: "s1",
      user: { id: "aoi", displayName: "あおい" },
      message: "道にまよった",
    }),
  });
  expect(shown).toHaveBeenCalledWith(
    "🆘 あおいさんからSOS！",
    expect.objectContaining({
      description: "道にまよった",
      action: expect.objectContaining({ label: "マップで見る" }),
    }),
  );
  const { action } = shown.mock.calls[0]![1] as { action: { onClick(): void } };
  action.onClick();
  expect(openHref).toHaveBeenCalledWith("/map?sos=s1");
  await unmount();
});
