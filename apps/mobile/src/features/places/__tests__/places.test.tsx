import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, common, create, engagement, fromDate, geo } from "@tokuly/api";
import { historyKeys } from "@tokuly/core/history";
import { placeKeys } from "@tokuly/core/places";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { Linking } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useFriendsById } from "#/features/map/data";
import { useLocations } from "#/features/map/locations-store";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { answerConfirm, pendingConfirms, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { CheckInSheet } from "../check-in-sheet";
import { PlaceScreen } from "../place-screen";
import { PlacesScreen } from "../places-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => ({ timeZone: "Asia/Tokyo", user: { id: "me" } }),
}));
jest.mock("#/features/map/data", () => ({ useFriendsById: jest.fn(() => ({})) }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn() },
  useLocalSearchParams: () => ({}),
  useNavigation: () => ({ isFocused: mockIsFocused }),
  Stack: {
    // The header's controls are part of the screen: drawn where the test can press them.
    Screen: ({ options }: { options?: { headerRight?: () => ReactNode } }) =>
      options?.headerRight?.() ?? null,
  },
}));
// The map is the device's.
jest.mock("@maplibre/maplibre-react-native", () => {
  const { View } = require("react-native");
  const Stub = ({ children }: { children?: ReactNode }) =>
    require("react").createElement(View, null, children);
  return { Map: Stub, Camera: () => null, Marker: Stub };
});

/** Whether the screen under test is the one in front. */
const mockIsFocused = jest.fn(() => true);
/** 「削除する」 of the place's ⋮. */
const pressDelete = async () => {
  await fireEvent.press(await screen.findByTestId("place-menu"));
  await fireEvent.press(await screen.findByTestId("sheet-place-delete"));
};

/** A friend's precise pin of this moment, on the café's meridian. */
const pin = (userId: string, lat: number) =>
  create(geo.FriendLocationSchema, {
    userId,
    position: { lat, lng: 139.7 },
    precision: geo.GhostMode.PRECISE,
    recordedAt: fromDate(new Date()),
  });

const cafe = create(geo.PlaceSchema, {
  id: "p1",
  ownerId: "someone",
  name: "みんなのカフェ",
  emoji: "☕",
  label: geo.PlaceLabel.CUSTOM,
  center: { lat: 35.66, lng: 139.7 },
  visibility: common.Visibility.PUBLIC,
  address: "渋谷区",
});
const home = create(geo.PlaceSchema, {
  id: "p2",
  ownerId: "me",
  name: "おうち",
  label: geo.PlaceLabel.HOME,
  center: { lat: 35.7, lng: 139.6 },
  visibility: common.Visibility.PRIVATE,
});
const suggestion = create(geo.PlaceSuggestionSchema, {
  center: { lat: 35.68, lng: 139.75 },
  suggestedName: "部室",
  suggestedLabel: geo.PlaceLabel.CUSTOM,
  visitCount: 4,
  totalSeconds: 7200n,
});

/**
 * One account's place services. `switchOnWrite` answers every write only
 * after the person switched to another account; `held` writes are answered
 * when the test calls `answer()`; `unreachable` fails every read of a place.
 * What was written is listed.
 */
function placesOf({ switchOnWrite = false, held = false, unreachable = false } = {}) {
  let switched = false;
  const written: { name: string; request: unknown }[] = [];
  const write = <T,>(name: string, request: unknown, answer: T) => {
    written.push({ name, request });
    if (switchOnWrite) switched = true;
    if (held) return new Promise<T>((resolve) => waiting.push(() => resolve(answer)));
    return Promise.resolve(answer);
  };
  const client = {
    service: () => ({
      listMyPlaces: async () => ({ places: [home] }),
      listPlaceSuggestions: async () => ({ suggestions: [suggestion] }),
      listFavoritePlaces: async () => ({ places: [], page: { nextCursor: "" } }),
      getPlace: async ({ placeId }: { placeId: string }) => {
        if (unreachable) throw new ConnectError("no network", Code.Unavailable);
        return create(geo.GetPlaceResponseSchema, {
          place: placeId === "p2" ? home : cafe,
          friendsVisited: [{ id: "u2", handle: "mio", displayName: "みお" }],
          totalVisitCount: 3,
        });
      },
      listVisits: async () => ({ visits: [], page: { nextCursor: "" } }),
      searchPlaces: (request: unknown) => {
        written.push({ name: "search", request });
        return Promise.resolve({ results: [{ place: cafe, name: cafe.name, friendsVisited: [] }] });
      },
      createPlace: (request: unknown) => write("create", request, { place: { name: "部室" } }),
      addBookmark: (request: unknown) => write("favor", request, {}),
      removeBookmark: (request: unknown) => write("unfavor", request, {}),
      deletePlace: (request: unknown) => write("delete", request, {}),
      checkIn: (request: unknown) => write("checkIn", request, { visit: {} }),
      batchGetEngagement: async ({ subjects }: { subjects: unknown[] }) => ({
        engagements: subjects.map((subject) => ({
          subject,
          reactions: { likeCount: 1n, viewerReactions: [], emojiCounts: [] },
          commentCount: 0n,
          shareCount: 0n,
          bookmarkCount: 0n,
          bookmarked: false,
          interactionsEnabled: true,
        })),
      }),
      setReaction: (request: unknown) =>
        write("react", request, {
          reactions: {
            likeCount: 2n,
            viewerReactions: [{ kind: engagement.ReactionKind.LIKE, emoji: "" }],
            emojiCounts: [],
          },
        }),
      listComments: async () => ({ comments: [], page: { nextCursor: "" } }),
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "me", api: client as never });
  jest.mocked(isActive).mockImplementation(() => !switched);
  return written;
}

/** The held writes, and answering them. */
const waiting: (() => void)[] = [];
async function answerWrites() {
  await act(async () => {
    for (const resolve of waiting.splice(0)) resolve();
  });
}

const newCache = () => testQueryClient({ defaultOptions: { queries: { retry: false } } });

function show(children: ReactNode, cache = newCache()) {
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={cache}>{children}</QueryClientProvider>
    </SafeAreaProvider>,
  );
}

const onClose = jest.fn();
const AT_CAFE = { placeId: "p1", name: "みんなのカフェ" };
beforeEach(() => {
  onClose.mockClear();
  mockIsFocused.mockReturnValue(true);
});

/** Presses the destructive button of the newest confirmation. */
function confirm(which?: number) {
  answerConfirm(true, which);
}
afterEach(() => {
  waiting.length = 0;
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

describe("the places screen", () => {
  it("shows the own places and the slots still free", async () => {
    placesOf();
    await show(<PlacesScreen />);
    expect(await screen.findByText("おうち")).toBeTruthy();
    expect(screen.getByTestId("places-add-school")).toBeTruthy();
    expect(screen.queryByTestId("places-add-home")).toBeNull();
  });

  it("leaves an import's suggestions to the import screen, with a way there", async () => {
    placesOf();
    const services = jest.mocked(api)().service(geo.PlaceService);
    const faraway = create(geo.PlaceSuggestionSchema, {
      id: "s9",
      importId: "i1",
      source: geo.PlaceSuggestionSource.IMPORT,
      suggestedName: "遠くの公園",
      center: { lat: 35.7, lng: 139.8 },
    });
    jest.mocked(api).mockReturnValue({
      service: () => ({
        ...services,
        listPlaceSuggestions: async () => ({ suggestions: [suggestion, faraway] }),
      }),
    } as never);
    await show(<PlacesScreen />);

    expect(await screen.findByText("インポートから場所の候補が 1 件あるよ")).toBeTruthy();
    expect(screen.getAllByTestId("places-suggestion")).toHaveLength(1);
    expect(screen.queryByText(/遠くの公園/)).toBeNull();
    fireEvent.press(screen.getByTestId("places-import-suggestions"));
    expect(router.push).toHaveBeenCalledWith("/settings/import");
  });

  it("registers a suggested spot as a private place", async () => {
    const written = placesOf();
    await show(<PlacesScreen />);
    await fireEvent.press(await screen.findByTestId("places-suggestion-accept"));
    await waitFor(() => expect(written).toHaveLength(1));
    expect(written[0]?.request).toMatchObject({
      name: "部室",
      visibility: common.Visibility.PRIVATE,
      center: { lat: 35.68, lng: 139.75 },
    });
  });

  it("offers a registered spot only once, even while the server still suggests it", async () => {
    const written = placesOf();
    await show(<PlacesScreen />);
    await fireEvent.press(await screen.findByTestId("places-suggestion-accept"));
    await waitFor(() => expect(screen.queryByTestId("places-suggestion")).toBeNull());
    expect(written.map((entry) => entry.name)).toEqual(["create"]);
  });

  it("puts a suggestion off without telling the server", async () => {
    const written = placesOf();
    await show(<PlacesScreen />);
    await fireEvent.press(await screen.findByTestId("places-suggestion-dismiss"));
    await waitFor(() => expect(screen.queryByTestId("places-suggestion")).toBeNull());
    expect(written).toEqual([]);
  });

  it("searches by name without the phone's position", async () => {
    const written = placesOf();
    await show(<PlacesScreen />);
    await fireEvent.press(screen.getByTestId("places-tab-search"));
    await fireEvent.changeText(screen.getByTestId("place-finder-search"), "カフェ");
    expect(await screen.findByText("みんなのカフェ")).toBeTruthy();
    expect(written).toEqual([{ name: "search", request: { query: "カフェ", limit: 20 } }]);
  });
});

describe("a place", () => {
  it("opens on the live map from a search result and from its own still map", async () => {
    placesOf();
    await show(<PlacesScreen />);
    await fireEvent.press(screen.getByTestId("places-tab-search"));
    await fireEvent.changeText(screen.getByTestId("place-finder-search"), "カフェ");
    await fireEvent.press(await screen.findByTestId("found-p1"));
    expect(router.push).toHaveBeenLastCalledWith("/map?place=p1");
    jest.mocked(router.push).mockClear();
    await show(<PlaceScreen placeId="p1" />);
    await fireEvent.press(await screen.findByTestId("place-map"));
    expect(router.push).toHaveBeenLastCalledWith("/map?place=p1");
  });

  it("offers what its sheet on the map does, the way there in a map app too", async () => {
    placesOf();
    const open = jest.spyOn(Linking, "openURL").mockResolvedValue(undefined);
    await show(<PlaceScreen placeId="p1" />);
    await screen.findByTestId("action-tiles");
    for (const id of ["checkIn", "drop", "note", "plan", "wayThere", "favorite", "share"])
      expect(screen.getByTestId(`action-${id}`)).toBeTruthy();
    await fireEvent.press(screen.getByTestId("action-directions"));
    expect(open).toHaveBeenCalledWith(expect.stringContaining("35.66,139.7"));
    // Without the phone's position a check-in is still taken: the place says where.
    await fireEvent.press(screen.getByTestId("action-checkIn"));
    expect(await screen.findByTestId("check-in-target")).toHaveTextContent(/みんなのカフェ/);
  });

  it("says which friends are there now, from the pins of the map", async () => {
    placesOf();
    jest
      .mocked(useFriendsById)
      .mockReturnValue({ u2: { user: { id: "u2", handle: "mio", displayName: "みお" } } } as never);
    useLocations.setState({ friends: { u2: pin("u2", 35.66) } });
    await show(<PlaceScreen placeId="p1" />);
    expect(await screen.findByTestId("place-friends-here")).toBeTruthy();
    await act(async () => useLocations.setState({ friends: { u2: pin("u2", 35.7) } }));
    expect(screen.queryByTestId("place-friends-here")).toBeNull();
  });

  it("is saved by someone it does not belong to", async () => {
    const written = placesOf();
    await show(<PlaceScreen placeId="p1" />);
    await fireEvent.press(await screen.findByTestId("action-favorite"));
    await waitFor(() => expect(written.map((entry) => entry.name)).toEqual(["favor"]));
    await waitFor(() =>
      expect(screen.getByTestId("action-favorite").props.accessibilityState).toEqual({
        selected: true,
      }),
    );
    expect(screen.queryByTestId("place-menu")).toBeNull();
  });

  it("shared by someone else is liked and commented on in the app", async () => {
    const written = placesOf();
    await show(<PlaceScreen placeId="p1" />);
    await fireEvent.press(await screen.findByTestId("place-like"));
    await waitFor(() => expect(written.map((entry) => entry.name)).toEqual(["react"]));
    expect(written[0]?.request).toMatchObject({
      subject: { type: common.SubjectType.PLACE, id: "p1" },
    });
    expect(screen.getByTestId("place-more")).toBeTruthy();
    expect(screen.queryByTestId("place-talk")).toBeNull();
  });

  it("that is private shows no reactions or comments", async () => {
    placesOf();
    await show(<PlaceScreen placeId="p2" />);
    await screen.findByTestId("place-menu");
    expect(screen.queryByTestId("place-engagement")).toBeNull();
  });

  it("of one's own is deleted after asking", async () => {
    const written = placesOf();
    await show(<PlaceScreen placeId="p2" />);
    await pressDelete();
    confirm();
    await waitFor(() => expect(written.map((entry) => entry.name)).toEqual(["delete"]));
    expect(router.back).toHaveBeenCalled();
    expect(screen.queryByTestId("action-favorite")).toBeNull();
  });

  it("is deleted once, however often it is confirmed", async () => {
    const written = placesOf({ held: true });
    await show(<PlaceScreen placeId="p2" />);
    await pressDelete();
    await pressDelete();
    confirm(0);
    confirm(0);
    await waitFor(() => expect(written).toHaveLength(1));
    await answerWrites();
    await pressDelete();
    // The third press asks nothing: the place is gone.
    expect(pendingConfirms()).toEqual([]);
    expect(written.map((entry) => entry.name)).toEqual(["delete"]);
  });

  it("leaves nothing of itself in memory once deleted", async () => {
    placesOf();
    const cache = newCache();
    cache.setQueryData(placeKeys.mine, { places: [home] });
    cache.setQueryData(historyKeys.visits(null, null, ""), { pages: [], pageParams: [] });
    await show(<PlaceScreen placeId="p2" />, cache);
    await pressDelete();
    confirm();
    await waitFor(() => expect(router.back).toHaveBeenCalled());
    // Not even until the lists are read again (which may fail).
    expect(cache.getQueryData(placeKeys.mine)).toBeUndefined();
    expect(cache.getQueryData(historyKeys.visits(null, null, ""))).toBeUndefined();
  });

  it("deleted from under another screen does not close that one", async () => {
    const written = placesOf({ held: true });
    const cache = newCache();
    cache.setQueryData(placeKeys.mine, { places: [home] });
    await show(<PlaceScreen placeId="p2" />, cache);
    await pressDelete();
    confirm();
    await waitFor(() => expect(written).toHaveLength(1));
    mockIsFocused.mockReturnValue(false);
    await answerWrites();
    await waitFor(() => expect(cache.getQueryData(placeKeys.mine)).toBeUndefined());
    expect(router.back).not.toHaveBeenCalled();
  });

  it("that cannot be read says so, not that it is gone", async () => {
    placesOf({ unreachable: true });
    await show(<PlaceScreen placeId="p1" />);
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.queryByText("この場所は見つからなかったよ")).toBeNull();
  });

  it("is checked in at once", async () => {
    const written = placesOf();
    await show(<CheckInSheet visible target={AT_CAFE} onClose={onClose} />);
    await fireEvent.press(await screen.findByTestId("check-in-submit"));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    const submit = screen.getByTestId("check-in-submit");
    await waitFor(() => expect(submit.props.accessibilityState.disabled).toBe(true));
    await fireEvent.press(submit);
    expect(written.map((entry) => entry.name)).toEqual(["checkIn"]);
  });

  it("checked in at after the sheet was closed closes nothing else", async () => {
    const written = placesOf({ held: true });
    const view = await show(<CheckInSheet visible target={AT_CAFE} onClose={onClose} />);
    await fireEvent.press(await screen.findByTestId("check-in-submit"));
    await waitFor(() => expect(written).toHaveLength(1));
    await view.unmount();
    await answerWrites();
    expect(written.map((entry) => entry.name)).toEqual(["checkIn"]);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("is checked in at with a few words", async () => {
    const written = placesOf();
    await show(<CheckInSheet visible target={AT_CAFE} onClose={onClose} />);
    await fireEvent.changeText(await screen.findByTestId("check-in-message"), "まったり");
    await fireEvent.press(screen.getByTestId("check-in-submit"));
    await waitFor(() => expect(written).toHaveLength(1));
    expect(written[0]?.request).toEqual({
      where: { case: "placeId", value: "p1" },
      message: "まったり",
      withUserIds: [],
    });
    expect(onClose).toHaveBeenCalled();
  });
});

describe("a place write answered after an account switch", () => {
  it("does not close the check-in over the next account's screens", async () => {
    const written = placesOf({ switchOnWrite: true });
    await show(<CheckInSheet visible target={AT_CAFE} onClose={onClose} />);
    await fireEvent.press(await screen.findByTestId("check-in-submit"));
    await waitFor(() => expect(written).toHaveLength(1));
    expect(onClose).not.toHaveBeenCalled();
    expect(said).not.toHaveBeenCalled();
  });

  it("does not mark the place a favorite of the next account", async () => {
    const written = placesOf({ switchOnWrite: true });
    await show(<PlaceScreen placeId="p1" />);
    await fireEvent.press(await screen.findByTestId("action-favorite"));
    await waitFor(() => expect(written).toHaveLength(1));
    expect(screen.queryByText("お気に入り済み")).toBeNull();
  });
});
