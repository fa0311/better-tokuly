import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, fromDate, geo, social } from "@tokuly/api";
import { router } from "expo-router";
import { startCall } from "#/features/chat/calls/session";
import { messageFriend } from "#/features/friends/relation";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { FriendCard } from "../friend-card";
import { useLocations } from "../locations-store";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/as-account", () => ({
  asAccount: (send: (account: unknown) => unknown) =>
    send({ api: jest.requireMock("#/lib/api").api() }),
}));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("../data", () => ({
  ...jest.requireActual("../data"),
  useGhostSettings: () => ({ data: undefined }),
}));
jest.mock("#/features/friends/relation", () => ({ messageFriend: jest.fn() }));
jest.mock("#/features/chat/calls/session", () => ({
  startCall: jest.fn(),
  useCallSession: (pick: (state: { active: null }) => unknown) => pick({ active: null }),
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

const renderCard = (friend = AOI) =>
  render(
    <QueryClientProvider client={testQueryClient()}>
      <FriendCard friend={friend} location={undefined} now={Date.UTC(2026, 11, 24)} />
    </QueryClientProvider>,
  );
const press = (id: string) => fireEvent.press(screen.getByTestId(`action-${id}`));

/** What the server was sent; `trips` are those under way. */
function serve(trips: geo.Trip[] = []) {
  const sent: { name: string; request: unknown }[] = [];
  const service = new Proxy(
    {},
    {
      get: (_target, name) => async (request: unknown) => {
        sent.push({ name: String(name), request });
        return { trips, friends: [] };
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
  it("offers the friend's actions the app has, in the model's order", async () => {
    await renderCard();
    expect(
      screen.getAllByTestId(/^action-(?!tiles)/).map((tile) => tile.props.accessibilityLabel),
    ).toEqual([
      "メッセージ",
      "音声通話",
      "向かう",
      "予定をつくる",
      "たまり場をつくる",
      "着いたら通知",
      "プロフィール",
      "もっと見る",
    ]);
  });

  it("leaves out what they do not take from me, and says nothing about it", async () => {
    await renderCard({ ...AOI, reach: create(common.PersonReachSchema) });
    expect(screen.queryByTestId("action-message")).toBeNull();
    expect(screen.queryByTestId("action-call")).toBeNull();
    expect(screen.getByTestId("action-plan")).toBeOnTheScreen();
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
    expect(router.push).toHaveBeenLastCalledWith("/plans/new?invite=u1&handle=aoi");
    await press("profile");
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

  it("says why the way there is closed while they cannot be seen", async () => {
    await renderCard();
    await press("wayThere");
    expect(screen.queryByTestId("trip-sheet")).toBeNull();
    expect(said).toHaveBeenCalledTimes(1);
  });

  it("sets an arrival alert about them", async () => {
    const sent = serve();
    await renderCard();
    await press("alert");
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
    expect(screen.getByTestId("hangout-invitee-aoi")).toBeOnTheScreen();
  });
});
