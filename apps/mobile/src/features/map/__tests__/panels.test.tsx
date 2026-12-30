import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, geo, social } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { SafetyPanel } from "../alerts";
import { GhostPanel } from "../ghost";
import { useLocations } from "../locations-store";
import { MePanel, MeTabs } from "../me-panel";
import { SharesPanel } from "../shares";
import { useSharing } from "../sharing";
import { TripsPanel } from "../trips";

jest.mock("@maplibre/maplibre-react-native", () => ({}));
jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => ({ user: { id: "me", handle: "me", displayName: "わたし" } }),
}));
const mockCopy = jest.fn(async (_text: string) => undefined);
jest.mock("#/lib/clipboard", () => ({
  canCopy: () => true,
  copyText: (text: string) => mockCopy(text),
}));

const NOW = Date.UTC(2026, 11, 24);
const AOI = { id: "aoi", handle: "aoi", displayName: "あおい" };
const REN = { id: "ren", handle: "ren", displayName: "れん" };

type Answers = Record<string, unknown>;
/** Answers as told, else with nothing; what was sent is returned. */
function serve(answers: Answers) {
  const sent: { name: string; request: unknown }[] = [];
  const nothing: Answers = {
    listFriends: { friends: [AOI, REN].map((user) => create(social.FriendSchema, { user })) },
    listActiveTrips: { trips: [] },
    listPlaceAlerts: create(geo.ListPlaceAlertsResponseSchema),
    listLiveShares: { shares: [] },
    listMyPlaces: { places: [] },
    getGhostSettings: create(geo.GetGhostSettingsResponseSchema),
    getActiveSos: create(geo.GetActiveSosResponseSchema),
    listMapStories: { reels: [] },
    getMapViews: create(social.GetMapViewsResponseSchema),
  };
  const service = new Proxy(
    {},
    {
      get: (_target, name) => async (request: unknown) => {
        sent.push({ name: String(name), request });
        if (answers[String(name)] instanceof Error) throw answers[String(name)];
        return answers[String(name)] ?? nothing[String(name)] ?? {};
      },
    },
  );
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  return sent;
}
const show = (panel: ReactNode) =>
  render(
    <QueryClientProvider
      client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      {panel}
    </QueryClientProvider>,
  );
const press = async (id: string) => fireEvent.press(await screen.findByTestId(id));

beforeEach(() => {
  jest.clearAllMocks();
  useLocations.setState({ friends: {}, own: null });
});

describe("one's own sheet", () => {
  it("says who looked and that ghost mode is on, which leads to its part", async () => {
    serve({
      getMapViews: create(social.GetMapViewsResponseSchema, { viewerCount: 3, viewers: [AOI] }),
      getGhostSettings: create(geo.GetGhostSettingsResponseSchema, {
        everyone: { mode: geo.GhostMode.FROZEN },
      }),
    });
    const onPart = jest.fn();
    await show(
      <MePanel now={NOW} part="sharing" onPart={onPart} onReel={jest.fn()} onShow={jest.fn()} />,
    );
    expect(await screen.findByText("この24時間で3人があなたのピンを見たよ")).toBeOnTheScreen();
    expect(await screen.findByText(/フリーズ中/)).toBeOnTheScreen();
    await press("sharing-ghost");
    expect(onPart).toHaveBeenLastCalledWith("ghost");
  });

  it("has what waits and what runs on its tabs", async () => {
    serve({
      listPlaceAlerts: create(geo.ListPlaceAlertsResponseSchema, {
        aboutMe: [{ id: "a", owner: AOI, status: geo.AlertStatus.PENDING_APPROVAL }],
      }),
    });
    await show(<MeTabs now={NOW} part="sharing" onPart={jest.fn()} />);
    expect(await screen.findByLabelText("みまもり 1")).toBeOnTheScreen();
    expect(screen.getByTestId("me-trips")).toHaveTextContent("おでかけ");
  });
});

describe("ghost mode", () => {
  it("is set for one friend alone, for the time chosen", async () => {
    const settings = create(geo.GetGhostSettingsResponseSchema, {
      overrides: { ren: { mode: geo.GhostMode.BLURRED } },
    });
    const sent = serve({ getGhostSettings: settings, setGhostMode: { settings } });
    await show(<GhostPanel now={NOW} />);
    expect(await screen.findByText("この人だけ別の設定")).toBeOnTheScreen();
    await press("ghost-timer-3600");
    await press("ghost-friend-aoi-frozen");
    await waitFor(() =>
      expect(sent).toContainEqual({
        name: "setGhostMode",
        request: { userIds: ["aoi"], mode: geo.GhostMode.FROZEN, durationSeconds: 3600 },
      }),
    );
  });
});

describe("a part that was not read", () => {
  it.each([
    ["listLiveShares", "共有中のリンクはないよ", <SharesPanel key="shares" now={NOW} />],
    ["listPlaceAlerts", "通知はまだないよ", <SafetyPanel key="safety" />],
    [
      "listActiveTrips",
      "いまはだれも移動してないみたい",
      <TripsPanel key="trips" now={NOW} onShow={jest.fn()} />,
    ],
    ["getGhostSettings", "正確", <GhostPanel key="ghost" now={NOW} />],
  ])("%s says so with another try, and never what is not known", async (read, untrue, panel) => {
    const answers: Answers = { [read]: new Error("offline") };
    serve(answers);
    await show(panel);
    const again = await screen.findByText("もう一度");
    expect(screen.queryByText(untrue)).toBeNull();
    delete answers[read];
    await fireEvent.press(again);
    expect(await screen.findByText(untrue)).toBeOnTheScreen();
  });
});

describe("trips", () => {
  const trip = (user: typeof AOI, id: string) =>
    create(geo.TripSchema, {
      id,
      user,
      status: geo.TripStatus.ACTIVE,
      mode: geo.TravelMode.WALK,
      destination: { name: "渋谷駅", resolved: { lat: 35.6, lng: 139.7 } },
      eta: timestampFromMs(NOW + 8 * 60_000),
    });

  it("start with looking for where to go", async () => {
    const sent = serve({
      searchPlaces: {
        results: [
          create(geo.PlaceSearchResultSchema, {
            name: "渋谷駅",
            position: { lat: 35.6, lng: 139.7 },
          }),
        ],
      },
    });
    await show(<TripsPanel now={NOW} onShow={jest.fn()} />);
    await press("trip-new");
    await fireEvent.changeText(screen.getByTestId("place-finder-search"), "渋谷");
    await press("found-area-0");
    await waitFor(() => expect(screen.getByTestId("trip-start")).toBeEnabled());
    await press("trip-start");
    await waitFor(() =>
      expect(sent).toContainEqual({
        name: "startTrip",
        request: {
          destination: {
            name: "渋谷駅",
            target: { case: "position", value: { lat: 35.6, lng: 139.7 } },
          },
          mode: geo.TravelMode.WALK,
          notifyOnArrival: true,
        },
      }),
    );
  });

  it("show whose they are and when they arrive; mine ends after a question", async () => {
    const mine = trip({ id: "me", handle: "me", displayName: "わたし" }, "mine");
    const sent = serve({ listActiveTrips: { trips: [mine, trip(AOI, "theirs")] } });
    const onShow = jest.fn();
    await show(<TripsPanel now={NOW} onShow={onShow} />);
    await fireEvent.press(await screen.findByText("あおいが渋谷駅へ"));
    expect(onShow).toHaveBeenCalledWith([{ lat: 35.6, lng: 139.7 }]);
    expect(screen.getAllByText(/^あと8分/)).toHaveLength(2);
    await press("trip-card-end");
    expect(sent.some(({ name }) => name === "endTrip")).toBe(false);
    await press("trip-end-confirm-ok");
    await waitFor(() =>
      expect(sent).toContainEqual({ name: "endTrip", request: { tripId: "mine" } }),
    );
    expect(await screen.findByTestId("trip-new")).toBeOnTheScreen();
  });
});

describe("arrival alerts", () => {
  it("let the one they are about say yes, and are set for a friend that is picked", async () => {
    const sent = serve({
      listPlaceAlerts: create(geo.ListPlaceAlertsResponseSchema, {
        aboutMe: [
          {
            id: "asked",
            owner: AOI,
            subjectPlaceLabel: geo.PlaceLabel.HOME,
            trigger: geo.AlertTrigger.ARRIVE,
            status: geo.AlertStatus.PENDING_APPROVAL,
          },
        ],
      }),
    });
    await show(<SafetyPanel />);
    expect(
      await screen.findByText("あなたがおうちに着いたら、あおいに通知がいく"),
    ).toBeOnTheScreen();
    await press("alert-approve");
    await waitFor(() =>
      expect(sent).toContainEqual({
        name: "respondPlaceAlert",
        request: { alertId: "asked", approve: true },
      }),
    );
    await press("alert-new");
    expect(screen.getByTestId("alert-create").props.accessibilityState.disabled).toBe(true);
    await press("alert-friend-open");
    await press("alert-friend-ren");
    await press("alert-create");
    await waitFor(() =>
      expect(sent).toContainEqual({
        name: "createPlaceAlert",
        request: {
          subjectUserId: "ren",
          trigger: geo.AlertTrigger.ARRIVE,
          recurring: false,
          where: { case: "subjectPlaceLabel", value: geo.PlaceLabel.HOME },
        },
      }),
    );
  });
});

describe("live shares", () => {
  it("say that nobody sees where I am while I do not share it, on a line that is there from the start", async () => {
    const before = useSharing.getState();
    const access = { foreground: "granted", servicesEnabled: true } as typeof before.access;
    serve({ listLiveShares: { shares: [] } });
    await show(<SharesPanel now={NOW} />);
    const line = () => screen.getByTestId("share-not-sharing");
    const room = line().props.style;
    // What I chose is not read from the phone yet.
    expect(line()).toHaveTextContent("");
    await act(async () => useSharing.setState({ loaded: true, access, choice: "off" }));
    expect(line()).toHaveTextContent(/いまは位置情報を共有していないから/);
    await act(async () => useSharing.setState({ choice: "on" }));
    expect(line()).toHaveTextContent("");
    expect(line().props.style).toEqual(room);
    await act(async () => useSharing.setState(before));
  });

  it("make a link that is copied at once, sent in a chat, and stopped after a question", async () => {
    const share = create(geo.LiveShareSchema, {
      id: "s",
      url: "https://elsewhere.example/share/token",
      label: "駅まで",
      viewCount: 2,
      expiresAt: timestampFromMs(NOW + 3_600_000),
    });
    const sent = serve({ createLiveShare: { share }, listLiveShares: { shares: [share] } });
    await show(<SharesPanel now={NOW} />);
    await press("share-duration-900");
    await press("share-create");
    await waitFor(() =>
      expect(mockCopy).toHaveBeenCalledWith(expect.stringMatching(/\/share\/token$/)),
    );
    expect(sent).toContainEqual({
      name: "createLiveShare",
      request: { durationSeconds: 900, label: "" },
    });
    await press("share-send");
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/share-chat",
      params: { url: expect.stringMatching(/\/share\/token$/), title: "いまの場所のリンク" },
    });
    await press("share-revoke");
    expect(sent.some(({ name }) => name === "revokeLiveShare")).toBe(false);
    await press("share-revoke-confirm-ok");
    await waitFor(() =>
      expect(sent).toContainEqual({ name: "revokeLiveShare", request: { shareId: "s" } }),
    );
  });
});
