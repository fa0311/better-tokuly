import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { Code, ConnectError, create, social } from "@tokuly/api";
import { router } from "expo-router";
import { useLocations } from "#/features/map/locations-store";
import { testQueryClient } from "#/testing/query";
import { NearbyCard } from "../nearby-card";

const mockSearch = jest.fn();
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("#/lib/api", () => ({
  api: () => ({ service: () => ({ discoverNearby: mockSearch }) }),
  apiWith: jest.fn(),
  authClient: jest.fn(),
}));
jest.mock("#/features/map/fresh-fix", () => ({ reportFreshFix: async () => null }));

const show = async () => {
  await act(async () =>
    useLocations.getState().setOwn({ lat: 35.66, lng: 139.7, accuracyMeters: 10 } as never),
  );
  await render(
    <QueryClientProvider client={testQueryClient()}>
      <NearbyCard />
    </QueryClientProvider>,
  );
  await fireEvent.press(screen.getByTestId("nearby-toggle"));
};

it("shows who searches nearby, and stops the search with the screen", async () => {
  let signal: AbortSignal | undefined;
  mockSearch.mockImplementation(async function* (_: unknown, options: { signal: AbortSignal }) {
    signal = options.signal;
    yield create(social.DiscoverNearbyResponseSchema, {
      users: [{ user: { id: "u2", handle: "aoi", displayName: "あおい" }, distanceMeters: 25 }],
    });
    await new Promise(() => {});
  });
  await show();
  expect(await screen.findByTestId("nearby-aoi")).toBeOnTheScreen();
  await screen.unmount();
  expect(signal?.aborted).toBe(true);
});

it("says that the person is not findable, and leads to where that is changed", async () => {
  // biome-ignore lint/correctness/useYield: it refuses before the first answer
  mockSearch.mockImplementation(async function* () {
    throw new ConnectError("no", Code.PermissionDenied, {
      "x-tokuly-error": "NEARBY_DISCOVERY_DISABLED",
    });
  });
  await show();
  await fireEvent.press(await screen.findByRole("link"));
  expect(router.push).toHaveBeenCalledWith("/settings/privacy");
});
