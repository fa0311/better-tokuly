import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, common, create, geo } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { askPermission } from "#/components/permission";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { CheckInSheet } from "../check-in-sheet";
import { PlaceFinder } from "../place-finder";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => ({ timeZone: "Asia/Tokyo", user: { id: "me" } }),
}));
jest.mock("#/features/map/data", () => ({ useFriendsById: jest.fn(() => ({})) }));
// The app may not know the position.
jest.mock("expo-location", () => ({
  hasServicesEnabledAsync: jest.fn(async () => true),
  getForegroundPermissionsAsync: jest.fn(async () => ({ granted: false, canAskAgain: true })),
}));
jest.mock("#/components/permission", () => ({
  ...jest.requireActual("#/components/permission"),
  askPermission: jest.fn(async () => true),
}));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn() },
  useLocalSearchParams: () => ({}),
  useNavigation: () => ({ isFocused: () => true }),
  Stack: { Screen: () => null },
}));

const place = (id: string, name: string, ownerId: string, visibility: common.Visibility) =>
  create(geo.PlaceSchema, {
    id,
    ownerId,
    name,
    emoji: "☕",
    label: geo.PlaceLabel.CUSTOM,
    center: { lat: 35.66, lng: 139.7 },
    visibility,
  });
const mine = place("p1", "わたしの部室", "me", common.Visibility.PRIVATE);
const friends = place("p2", "あおいの部室", "aoi", common.Visibility.FRIENDS);

/** The place service, which lists what is asked of it; `failing` refuses every search. */
function serve({ failing = false } = {}) {
  const searches: unknown[] = [];
  const checkIns: unknown[] = [];
  jest.mocked(api).mockReturnValue({
    service: () => ({
      listMyPlaces: async () => ({ places: [mine] }),
      listPlaceSuggestions: async () => ({ suggestions: [] }),
      searchPlaces: async (request: unknown) => {
        searches.push(request);
        if (failing) throw new ConnectError("no network", Code.Unavailable);
        const of = (each: geo.Place) => ({ place: each, name: each.name, position: each.center });
        return create(geo.SearchPlacesResponseSchema, {
          results: [of(mine), of(friends), { name: "部室町", position: { lat: 36, lng: 140 } }],
        });
      },
      checkIn: async (request: unknown) => {
        checkIns.push(request);
        return create(geo.CheckInResponseSchema, {});
      },
    }),
  } as never);
  return { searches, checkIns };
}

const show = (ui: ReactNode) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 400, height: 800 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        {ui}
      </QueryClientProvider>
    </SafeAreaProvider>,
  );

const type = (words: string) =>
  fireEvent.changeText(screen.getByTestId("place-finder-search"), words);

const onClose = jest.fn();
beforeEach(() => {
  onClose.mockClear();
  jest.clearAllMocks();
  jest.mocked(currentAccount).mockReturnValue({ id: "me" } as never);
  jest.mocked(isActive).mockReturnValue(true);
});

it("lists my places before a word is typed, and asks for the position only when told to", async () => {
  const { searches } = serve();
  await show(<PlaceFinder onPick={jest.fn()} />);
  expect(await screen.findByTestId("found-p1")).toBeTruthy();
  expect(searches).toEqual([]);
  expect(askPermission).not.toHaveBeenCalled();
  await fireEvent.press(await screen.findByTestId("place-finder-near"));
  expect(askPermission).toHaveBeenCalledWith("location");
  // Allowed, and the phone cannot tell: that is said.
  await waitFor(() => expect(said).toHaveBeenLastCalledWith("現在地がわからなかったよ"));
});

it("finds places and areas by name, and shows one on the map before it is chosen", async () => {
  serve();
  const onPick = jest.fn();
  await show(<PlaceFinder onPick={onPick} />);
  await type("部室");
  await screen.findByTestId("found-p2");
  expect(screen.getAllByTestId(/^found-(p\d|area-\d+)$/).map((row) => row.props.testID)).toEqual([
    "found-p1",
    "found-p2",
    "found-area-2",
  ]);
  await fireEvent.press(screen.getByTestId("found-area-2-map"));
  expect(screen.getByTestId("found-on-map")).toBeTruthy();
  await fireEvent.press(screen.getByTestId("found-back"));
  expect(onPick).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByTestId("found-area-2-map"));
  await fireEvent.press(screen.getByTestId("found-choose"));
  expect(onPick).toHaveBeenCalledWith(
    expect.objectContaining({ placeId: "", name: "部室町", location: { lat: 36, lng: 140 } }),
  );
});

it("does not offer a friend's own place for what others will read", async () => {
  serve();
  await show(<PlaceFinder forOthers onPick={jest.fn()} />);
  await type("部室");
  expect(await screen.findByTestId("found-p1")).toBeTruthy();
  expect(screen.queryByTestId("found-p2")).toBeNull();
});

it("leads to the map on the places page", async () => {
  serve();
  await show(<PlaceFinder />);
  await type("部室");
  await fireEvent.press(await screen.findByTestId("found-p2"));
  expect(router.push).toHaveBeenCalledWith("/map?place=p2");
});

it("says that a search failed, not that nothing is there", async () => {
  serve({ failing: true });
  await show(<PlaceFinder onPick={jest.fn()} />);
  await type("部室");
  expect(await screen.findByText(/もう一度/)).toBeTruthy();
  expect(screen.queryByText("見つからなかったよ")).toBeNull();
});

it("checks in at a place that was looked for, without the phone's position", async () => {
  const { checkIns } = serve();
  await show(<CheckInSheet visible onClose={onClose} />);
  await fireEvent.press(await screen.findByTestId("check-in-find"));
  await type("部室");
  await fireEvent.press(await screen.findByTestId("found-p2"));
  expect(await screen.findByTestId("check-in-where-found")).toBeTruthy();
  await fireEvent.press(screen.getByTestId("check-in-submit"));
  await waitFor(() => expect(checkIns).toHaveLength(1));
  expect(JSON.stringify(checkIns[0])).toContain("p2");
});
