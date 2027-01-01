import { QueryClientProvider } from "@tanstack/react-query";
import {
  act,
  fireEvent,
  render,
  screen,
  userEvent,
  waitFor,
  within,
} from "@testing-library/react-native";
import { common, create, fromDate, geo, social } from "@tokuly/api";
import { type FriendMark, tripTold } from "@tokuly/core/map";
import { router } from "expo-router";
import { startCall } from "#/features/chat/calls/session";
import { useCreate } from "#/features/create/store";
import { messageFriend } from "#/features/friends/message";
import { api } from "#/lib/api";
import i18n from "#/lib/i18n";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { FriendCard } from "../friend-card";
import { useLocations } from "../locations-store";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/as-account", () => ({
  asAccount: (send: (account: unknown) => unknown) =>
    send({ api: jest.requireMock("#/lib/api").api() }),
}));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => ({ user: { id: "me" } }),
}));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), navigate: jest.fn() } }));
jest.mock("../data", () => ({
  ...jest.requireActual("../data"),
  useGhostSettings: () => ({ data: undefined }),
}));
jest.mock("#/features/friends/message", () => ({ messageFriend: jest.fn() }));
jest.mock("#/features/chat/calls/session", () => ({
  startCall: jest.fn(),
  useActiveCallId: () => undefined,
}));
jest.mock("#/features/chat/open-direct", () => ({
  useOpenDirect: (go: (id: string) => void) => ({
    open: (userId: string) => go(`direct-${userId}`),
    opening: false,
  }),
}));

const AOI = create(social.FriendSchema, {
  user: { id: "u1", handle: "aoi", displayName: "あおい" },
  reach: { messages: true, calls: true },
});

const NOW = Date.UTC(2026, 11, 24);
const onReel = jest.fn();
const onGhost = jest.fn();
const renderCard = (friend = AOI, location?: geo.FriendLocation, queryClient = testQueryClient()) =>
  render(
    <QueryClientProvider client={queryClient}>
      <FriendCard friend={friend} location={location} now={NOW} onReel={onReel} onGhost={onGhost} />
    </QueryClientProvider>,
  );
const press = (id: string) => fireEvent.press(screen.getByTestId(`action-${id}`));

/** What the server was sent; `trips` are those under way, `before` is what happens before an answer. */
function serve(
  trips: geo.Trip[] = [],
  more: object = {},
  before?: (name: string) => Promise<unknown> | undefined,
) {
  const sent: { name: string; request: unknown }[] = [];
  const service = new Proxy(
    {},
    {
      get: (_target, name) => async (request: unknown) => {
        sent.push({ name: String(name), request });
        await before?.(String(name));
        return { trips, friends: [], entries: [{ user: AOI.user }], ...more };
      },
    },
  );
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  return sent;
}

beforeEach(() => {
  jest.clearAllMocks();
  useLocations.setState({ friends: {}, own: null });
  serve();
});

describe("FriendCard", () => {
  it("does not say a friend has no position while where friends are is unread", async () => {
    const no = i18n.t("friend.noLocation", { ns: "map" });
    let down = true;
    serve([], { locations: [] }, (name) =>
      name === "listFriendLocations" && down ? Promise.reject(new Error("offline")) : undefined,
    );
    await renderCard();
    const retry = await screen.findByText(i18n.t("actions.retry", { ns: "common" }));
    expect(screen.queryByText(no)).toBeNull();
    down = false;
    await fireEvent.press(retry);
    expect(await screen.findByText(no)).toBeOnTheScreen();
  });

  it("offers the friend's actions the app has, in the model's order", async () => {
    await renderCard();
    expect(
      screen.getAllByTestId(/^action-(?!tiles)/).map((tile) => tile.props.accessibilityLabel),
    ).toEqual([
      "メッセージ",
      "音声通話",
      "向かう",
      "予定をつくる",
      "まんなかで集まる",
      "たまり場をつくる",
      "ストーリー",
      "もっと見る",
    ]);
  });

  it("leaves out what they do not take from me, and says nothing about it", async () => {
    await renderCard({ ...AOI, reach: create(common.PersonReachSchema) });
    expect(screen.queryByTestId("action-message")).toBeNull();
    expect(screen.queryByTestId("action-call")).toBeNull();
    expect(screen.getByTestId("action-plan")).toBeOnTheScreen();
  });

  it("plays what they did lately, from the card", async () => {
    await renderCard();
    await press("reel");
    // Whether there is a reel is not known yet: the press is not refused.
    expect(onReel).toHaveBeenCalled();
  });

  it("has no line for a way nobody can be told: only two who see each other now have one", async () => {
    const seen = (recordedAt: number) =>
      create(geo.FriendLocationSchema, {
        userId: "u1",
        position: { lat: 35.01, lng: 139 },
        precision: geo.GhostMode.PRECISE,
        recordedAt: fromDate(new Date(recordedAt)),
      });
    const own = { lat: 35, lng: 139 } as never;
    useLocations.setState({ own });
    const { unmount } = await renderCard(AOI, seen(NOW - 2 * 3_600_000));
    expect(screen.queryByTestId("travel-walk")).toBeNull();
    await unmount();
    useLocations.setState({ own: null });
    await renderCard(AOI, seen(NOW));
    expect(screen.queryByTestId("travel-walk")).toBeNull();
    await act(async () => useLocations.setState({ own }));
    expect(await screen.findByTestId("travel-walk")).toBeOnTheScreen();
  });

  it("says how far away they are and how long it takes, and starts the way chosen there", async () => {
    const here = create(geo.FriendLocationSchema, {
      userId: "u1",
      position: { lat: 35.01, lng: 139 },
      precision: geo.GhostMode.PRECISE,
      recordedAt: fromDate(new Date()),
      locality: { ja: "渋谷区", en: "Shibuya" },
    });
    useLocations.setState({ friends: { u1: here }, own: { lat: 35, lng: 139 } as never });
    const sent = serve([], { durationSeconds: 600, distanceMeters: 1200, provider: "estimate" });
    await renderCard(AOI, here);
    expect(await screen.findByTestId("friend-distance")).toHaveTextContent(/1\.1 ?km/);
    expect(await screen.findByText(/10分/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("travel-bicycle"));
    await waitFor(() =>
      expect(sent).toContainEqual({
        name: "getDirections",
        request: {
          destination: { target: { case: "userId", value: "u1" } },
          mode: geo.TravelMode.BICYCLE,
        },
      }),
    );
    await press("wayThere");
    await waitFor(() => expect(screen.getByTestId("trip-start")).toBeEnabled());
    await fireEvent.press(screen.getByTestId("trip-start"));
    await waitFor(() =>
      expect(sent).toContainEqual({
        name: "startTrip",
        request: expect.objectContaining({ mode: geo.TravelMode.BICYCLE }),
      }),
    );
  });

  it("says how they are: asleep, how long there, the battery, the weather, and when they were seen", async () => {
    await renderCard(
      AOI,
      create(geo.FriendLocationSchema, {
        userId: "u1",
        position: { lat: 35.01, lng: 139 },
        precision: geo.GhostMode.PRECISE,
        recordedAt: fromDate(new Date(NOW - 60_000)),
        stationarySince: fromDate(new Date(NOW - 2 * 3600_000)),
        sleeping: true,
        batteryPercent: 12,
        temperatureCelsius: 8.4,
        status: { emoji: "📚", text: "べんきょう中" },
      }),
    );
    const facts = within(screen.getByTestId("friend-facts"));
    for (const words of [/おやすみ中/, /ここに2時間/, "のこりわずか", /8°C/, /最終更新/])
      expect(facts.getByText(words)).toBeOnTheScreen();
    expect(screen.getByText("📚 べんきょう中")).toBeOnTheScreen();
  });

  it("lists the last bumps of the two, and leads to how everybody sees me", async () => {
    serve([], {
      bumps: [
        create(social.BumpSchema, {
          id: "b1",
          pairCount: 7,
          placeName: "ハチ公前",
          createdAt: fromDate(new Date(NOW - 3600_000)),
        }),
      ],
    });
    await renderCard();
    expect(await screen.findByText("バンプ 7回")).toBeOnTheScreen();
    expect(screen.getByText("ハチ公前")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("friend-ghost-settings"));
    expect(onGhost).toHaveBeenCalled();
  });

  it("measures no way to somebody seen as an area", async () => {
    useLocations.setState({ own: { lat: 35, lng: 139 } as never });
    await renderCard(
      AOI,
      create(geo.FriendLocationSchema, {
        userId: "u1",
        position: { lat: 35.01, lng: 139 },
        precision: geo.GhostMode.BLURRED,
        recordedAt: fromDate(new Date()),
      }),
    );
    expect(screen.queryByTestId("friend-distance")).toBeNull();
    expect(screen.queryByTestId("travel-walk")).toBeNull();
  });

  it("messages and calls them", async () => {
    await renderCard();
    await press("message");
    expect(messageFriend).toHaveBeenCalledWith("u1");
    await press("call");
    expect(startCall).toHaveBeenCalledWith(expect.anything(), "direct-u1", false);
  });

  it("opens a plan with them invited, and their profile", async () => {
    await renderCard();
    await press("plan");
    expect(router.push).toHaveBeenLastCalledWith("/plans/new?invite=u1");
    await press("more");
    await fireEvent.press(screen.getByText("プロフィール"));
    expect(router.push).toHaveBeenLastCalledWith(expect.stringMatching(/^\/u\/aoi/));
  });

  it("opens the ways to share, and what to report", async () => {
    await renderCard();
    await press("more");
    await fireEvent.press(screen.getByText("シェアする"));
    expect(screen.getByText("チャットで送る")).toBeOnTheScreen();
    await press("more");
    await fireEvent.press(screen.getByText("通報する"));
    expect(screen.getByText("スパム・宣伝")).toBeOnTheScreen();
  });

  it("throws a bigger one the longer it is held", async () => {
    const sent = serve();
    await renderCard();
    await userEvent.longPress(screen.getByTestId("react-hearts"), { duration: 900 });
    await waitFor(() =>
      expect(sent).toContainEqual({
        name: "sendMapReaction",
        request: { userIds: ["u1"], intensity: 3, kind: social.MapReactionKind.HEARTS },
      }),
    );
  });

  it("throws a reaction at their pin, knocks once for a burst of taps, and says why no buzz", async () => {
    const sent = serve();
    await renderCard();
    await fireEvent.press(screen.getByTestId("react-hearts"));
    await waitFor(() =>
      expect(sent).toContainEqual({
        name: "sendMapReaction",
        request: { userIds: ["u1"], intensity: 1, kind: social.MapReactionKind.HEARTS },
      }),
    );
    await fireEvent.press(screen.getByTestId("nudge-knock"));
    await fireEvent.press(screen.getByTestId("nudge-knock"));
    await waitFor(() =>
      expect(sent).toContainEqual({ name: "knock", request: { userId: "u1", count: 2 } }),
    );
    // Where they are is not known: the button is there, and tells.
    said.mockClear();
    await fireEvent.press(screen.getByTestId("nudge-buzz"));
    expect(said).toHaveBeenCalledTimes(1);
    expect(sent.some(({ name }) => name === "buzz")).toBe(false);
  });

  const seen = (userId = "u1") =>
    create(geo.FriendLocationSchema, {
      userId,
      position: { lat: 35.68, lng: 139.76 },
      recordedAt: fromDate(new Date()),
    });
  const showBoth = () =>
    useLocations.setState({
      friends: { u1: seen() },
      own: { lat: 35.68, lng: 139.77, accuracyMeters: 10, recordedAt: Date.now() } as never,
    });

  it("starts on the way to them", async () => {
    showBoth();
    const sent = serve();
    await renderCard();
    await press("wayThere");
    await waitFor(() => expect(screen.getByTestId("trip-start")).toBeEnabled());
    await fireEvent.press(screen.getByTestId("trip-start"));
    await waitFor(() =>
      expect(sent).toContainEqual({
        name: "startTrip",
        request: {
          destination: { target: { case: "userId", value: "u1" }, name: "あおい" },
          mode: geo.TravelMode.WALK,
          notifyOnArrival: true,
        },
      }),
    );
  });

  it("says that the trip started, though it was heard of before the answer", async () => {
    showBoth();
    const trip = create(geo.TripSchema, {
      id: "t1",
      user: { id: "me" },
      destination: { target: { case: "userId", value: "u1" } },
      status: geo.TripStatus.ACTIVE,
    });
    const queryClient = testQueryClient();
    serve([], { trip }, (name) => {
      if (name !== "startTrip") return;
      tripTold(queryClient, trip);
      return screen.findByTestId("trip-end");
    });
    await renderCard(AOI, undefined, queryClient);
    await press("wayThere");
    await waitFor(() => expect(screen.getByTestId("trip-start")).toBeEnabled());
    said.mockClear();
    await fireEvent.press(screen.getByTestId("trip-start"));
    await waitFor(() => expect(said).toHaveBeenCalledTimes(1));
    expect(said.mock.calls[0]?.[0]).toBe(i18n.t("map:trips.started"));
  });

  it("says why the way there is closed while they cannot be seen", async () => {
    await renderCard();
    await press("wayThere");
    expect(screen.queryByTestId("trip-sheet")).toBeNull();
    expect(said).toHaveBeenCalledTimes(1);
  });

  it("says what they are up to, and opens the area of a ひま on the map", async () => {
    const card = (marks: FriendMark[]) => (
      <QueryClientProvider client={testQueryClient()}>
        <FriendCard
          friend={AOI}
          location={undefined}
          marks={marks}
          now={NOW}
          onReel={onReel}
          onGhost={onGhost}
        />
      </QueryClientProvider>
    );
    await render(
      card([
        { id: "studying", emoji: "📖", text: "勉強中 · 化学基礎" },
        { id: "free", emoji: "🙌", text: "今ひま · 📍はらじゅく", path: "/map?at=35.66,139.7" },
      ]),
    );
    expect(screen.getByTestId("friend-fact-studying")).toHaveTextContent("📖 勉強中 · 化学基礎");
    expect(screen.getByTestId("friend-fact-studying")).toBeDisabled();
    await fireEvent.press(screen.getByTestId("friend-fact-free"));
    expect(router.navigate).toHaveBeenLastCalledWith("/map?at=35.66,139.7");
  });

  it("sets an arrival alert about them", async () => {
    const sent = serve();
    await renderCard();
    await press("more");
    await fireEvent.press(screen.getByText("着いたら通知"));
    await fireEvent.press(screen.getByTestId("alert-spot-school"));
    await fireEvent.press(screen.getByTestId("alert-when-leave"));
    await fireEvent.press(screen.getByTestId("alert-create"));
    await waitFor(() =>
      expect(sent).toContainEqual({
        name: "createPlaceAlert",
        request: {
          subjectUserId: "u1",
          trigger: geo.AlertTrigger.LEAVE,
          recurring: false,
          where: { case: "subjectPlaceLabel", value: geo.PlaceLabel.SCHOOL },
        },
      }),
    );
  });

  it("opens a new hangout with them invited", async () => {
    await renderCard();
    await press("hangout");
    expect(useCreate.getState().starting).toMatchObject({
      kind: "hangout",
      invited: [{ handle: "aoi" }],
    });
  });
});
