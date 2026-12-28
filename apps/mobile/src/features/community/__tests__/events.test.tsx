import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, community, create, fromDate } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { EditEventScreen, NewEventScreen } from "../event-form-screen";
import { EventScreen } from "../event-screen";
import { EventsScreen } from "../events-screen";

jest.mock("@maplibre/maplibre-react-native", () => {
  const { View } = require("react-native");
  const Stub = ({ children }: { children?: ReactNode }) =>
    require("react").createElement(View, null, children);
  return { Map: Stub, Camera: () => null, Marker: Stub };
});
jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => ({ timeZone: "Asia/Tokyo" }),
}));
jest.mock("expo-router", () => ({
  Stack: jest.requireActual("#/testing/header").Stack,
  useLocalSearchParams: () => ({}),
  useFocusEffect: () => undefined,
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn(), dismissTo: jest.fn() },
}));

const club = create(community.CommunitySchema, {
  id: "c1",
  handle: "tennis",
  name: "テニス部",
  viewer: {
    status: community.MembershipStatus.MEMBER,
    permissions: [community.Permission.CREATE_EVENT],
  },
});
/** Tomorrow at a whole minute, as the form types it. */
const tomorrow = (Math.floor(Date.now() / 60_000) + 1440) * 60_000;
const facts = {
  id: "e1",
  communityId: "c1",
  title: "朝練",
  startsAt: fromDate(new Date(tomorrow)),
  endsAt: fromDate(new Date(tomorrow + 3_600_000)),
  place: { name: "テニスコート" },
  capacity: 8,
  goingCount: 3,
  placesLeft: 5,
};
const practice = create(community.CalendarEventSchema, facts);

/** The same event, the caller's own. */
const mine = create(community.CalendarEventSchema, {
  ...facts,
  place: { name: "テニスコート", placeId: "p1", location: { lat: 35, lng: 139 } },
  viewer: { canManage: true },
});

/** One account's community and event services; every write is listed. */
function eventsOf(event = practice, methods: Record<string, unknown> = {}) {
  const written: { name: string; request: unknown }[] = [];
  const client = {
    service: () => ({
      getCommunity: async () => ({ community: club }),
      listEvents: async () => ({ events: [practice] }),
      getEvent: async () => ({ event }),
      batchGetEngagement: async () => ({ engagements: [] }),
      listAttendees: async () => ({
        attendees: [{ user: { id: "u1", handle: "aoi", displayName: "あおい" }, status: 1 }],
      }),
      createEvent: async (request: unknown) => {
        written.push({ name: "create", request });
        return { event: create(community.CalendarEventSchema, { id: "e9", communityId: "c1" }) };
      },
      rsvp: async (request: unknown) => {
        written.push({ name: "rsvp", request });
        return {
          event: create(community.CalendarEventSchema, {
            id: "e1",
            communityId: "c1",
            title: "朝練",
            viewer: { status: community.AttendanceStatus.GOING },
          }),
        };
      },
      ...methods,
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s", userId: "me", api: client as never });
  jest.mocked(isActive).mockReturnValue(true);
  return written;
}

function show(children: ReactNode) {
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 800 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>{children}</QueryClientProvider>
    </SafeAreaProvider>,
  );
}

afterEach(() => jest.clearAllMocks());

describe("community events", () => {
  it("lists the coming events, and offers making one to whoever may", async () => {
    eventsOf();
    await show(<EventsScreen handle="tennis" />);
    expect(await screen.findByText("朝練")).toBeTruthy();
    expect(screen.getByText("のこり5人")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("event-create"));
    expect(router.push).toHaveBeenCalledWith("/g/tennis/new-event");
  });

  it("makes an event on the account's clock and opens it", async () => {
    const written = eventsOf();
    await show(<NewEventScreen handle="tennis" />);
    await fireEvent.changeText(await screen.findByTestId("event-title"), "勉強会");
    await fireEvent.changeText(screen.getByTestId("event-date"), "2026-12-05");
    await fireEvent.changeText(screen.getByTestId("event-time"), "10:00");
    await fireEvent.changeText(screen.getByTestId("event-place"), "図書室");
    await fireEvent.changeText(screen.getByTestId("event-capacity"), "12");
    await fireEvent.press(screen.getByTestId("event-save"));
    await waitFor(() => expect(written).toHaveLength(1));
    expect(written[0]?.request).toMatchObject({
      communityId: "c1",
      title: "勉強会",
      startsAt: { seconds: BigInt(Date.UTC(2026, 11, 5, 1, 0) / 1000) },
      place: { name: "図書室" },
      capacity: 12,
      online: false,
    });
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/g/tennis/e/e9"));
  });

  it("says at each field what is missing, and what is wrong with an end", async () => {
    const written = eventsOf();
    await show(<NewEventScreen handle="tennis" />);
    await fireEvent.changeText(await screen.findByTestId("event-end-date"), "2020-01-01");
    await fireEvent.press(screen.getByTestId("event-save"));
    expect(await screen.findByText("タイトルは1〜100文字で入力してね")).toBeOnTheScreen();
    expect(screen.getByText(/^日時を確認してね/)).toBeOnTheScreen();
    expect(screen.getByText("場所のなまえを入れてね")).toBeOnTheScreen();
    // Online there is no place to give; the address may come later.
    await fireEvent.changeText(screen.getByTestId("event-title"), "勉強会");
    await fireEvent.changeText(screen.getByTestId("event-end-date"), "");
    await fireEvent(screen.getByTestId("event-online"), "valueChange", true);
    await fireEvent.press(screen.getByTestId("event-save"));
    await waitFor(() => expect(written).toHaveLength(1));
    expect(written[0]?.request).toMatchObject({ online: true, place: undefined });
  });

  it("asks who is no member to join first, in the place of the answers", async () => {
    eventsOf();
    const { viewer } = club;
    club.viewer = undefined;
    await show(<EventScreen handle="tennis" eventId="e1" />);
    expect(await screen.findByTestId("event-join-community")).toBeTruthy();
    expect(screen.queryByTestId("event-going")).toBeNull();
    club.viewer = viewer;
  });

  it("answers going, and shows who is going", async () => {
    const written = eventsOf();
    await show(<EventScreen handle="tennis" eventId="e1" />);
    expect(await screen.findByText("テニスコート")).toBeTruthy();
    expect(await screen.findByText("あおい")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("event-going"));
    await waitFor(() =>
      expect(written).toEqual([
        { name: "rsvp", request: { eventId: "e1", answer: community.RsvpAnswer.GOING } },
      ]),
    );
  });

  it("changes an event: only what was typed differs, and its picture stays as it was", async () => {
    const updateEvent = jest.fn(async () => ({ event: mine }));
    eventsOf(mine, { updateEvent });
    await show(<EditEventScreen handle="tennis" eventId="e1" />);
    await fireEvent.changeText(await screen.findByTestId("event-title"), "夕練");
    await fireEvent.press(screen.getByTestId("event-save"));
    await waitFor(() => expect(router.back).toHaveBeenCalled());
    expect(updateEvent).toHaveBeenCalledWith({
      eventId: "e1",
      title: "夕練",
      description: "",
      startsAt: practice.startsAt,
      endsAt: practice.endsAt,
      place: { name: "テニスコート", address: "", placeId: "p1", location: { lat: 35, lng: 139 } },
      online: undefined,
      onlineUrl: "",
      capacity: 8,
      coverAssetId: undefined,
    });
  });

  it("calls an event off with its reason, and removes it once that is confirmed", async () => {
    const cancelEvent = jest.fn(async () => ({ event: { ...mine, cancelled: true } }));
    const deleteEvent = jest.fn(async () => ({}));
    eventsOf(mine, { cancelEvent, deleteEvent });
    await show(<EventScreen handle="tennis" eventId="e1" />);
    await fireEvent.press(await screen.findByTestId("event-more"));
    await fireEvent.press(await screen.findByTestId("sheet-cancel"));
    await fireEvent.changeText(await screen.findByTestId("event-cancel-reason"), "雨");
    await fireEvent.press(screen.getByTestId("event-cancel-ok"));
    await waitFor(() => expect(cancelEvent).toHaveBeenCalledWith({ eventId: "e1", reason: "雨" }));
    expect(await screen.findByText("中止")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("event-more"));
    expect(screen.queryByTestId("sheet-edit")).toBeNull();
    await fireEvent.press(await screen.findByTestId("sheet-delete"));
    await answerNextConfirm(true);
    await waitFor(() => expect(router.dismissTo).toHaveBeenCalledWith("/g/tennis/events"));
    expect(deleteEvent).toHaveBeenCalledTimes(1);
  });

  it("checks in with the code on show, and says at the field when it is wrong", async () => {
    const checkIn = jest
      .fn()
      .mockRejectedValueOnce(
        new ConnectError("", Code.InvalidArgument, { "x-tokuly-error": "CODE_INVALID" }),
      )
      .mockResolvedValue({});
    const now = create(community.CalendarEventSchema, {
      ...facts,
      startsAt: fromDate(new Date(Date.now() - 60_000)),
      viewer: { status: community.AttendanceStatus.GOING },
    });
    eventsOf(now, { checkIn });
    await show(<EventScreen handle="tennis" eventId="e1" />);
    await fireEvent.changeText(await screen.findByTestId("check-in-code"), "12a3456");
    await fireEvent.press(screen.getByTestId("check-in-send"));
    expect(await screen.findByText(/^コードがちがうみたい/)).toBeOnTheScreen();
    expect(checkIn).toHaveBeenCalledWith({ eventId: "e1", code: "123456" });
    await fireEvent.changeText(screen.getByTestId("check-in-code"), "654321");
    await fireEvent.press(screen.getByTestId("check-in-send"));
    await waitFor(() => expect(said).toHaveBeenCalledWith("チェックインしたよ！たのしんでね"));
  });
});
