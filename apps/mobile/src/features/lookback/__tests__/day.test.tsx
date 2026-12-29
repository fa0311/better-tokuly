import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, feed, fromDate, geo, moments, notes, plans } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { screenFor } from "#/seams/links";
import { testQueryClient } from "#/testing/query";
import { LookbackDayScreen } from "../day-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => ({
    timeZone: "Asia/Tokyo",
    user: { id: "u1", handle: "aoi", displayName: "あおい" },
  }),
}));
jest.mock("#/features/settings/data", () => ({
  useSettings: () => ({ data: { privacy: { recordHistory: true } } }),
}));
jest.mock("expo-router", () => ({
  usePreventRemove: jest.fn(),
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn() },
  useNavigation: () => ({ isFocused: () => true }),
  Stack: { Screen: () => null },
}));
jest.mock("#/features/navigation/tabs-under", () => ({ openHref: jest.fn() }));
// The map is the device's.
jest.mock("@maplibre/maplibre-react-native", () => {
  const { View } = require("react-native");
  const Stub = ({ children }: { children?: ReactNode }) =>
    require("react").createElement(View, null, children);
  return { Map: Stub, Camera: () => null, Marker: Stub, GeoJSONSource: Stub, Layer: () => null };
});

const DAY = "2026-11-21";
const noon = fromDate(new Date("2026-11-21T03:00:00Z"));
const page = { nextCursor: "" };

/** The person's day: a story, a moment, a vlog, a visit, a plan and an entry of the log. */
function serve(over: Record<string, unknown> = {}) {
  const calls = {
    getDay: async () =>
      create(geo.GetDayResponseSchema, {
        summary: { date: DAY, distanceMeters: 3200, visitCount: 1 },
        visits: [{ id: "v1", name: "カフェ", arrivedAt: noon, departedAt: noon }],
      }),
    getRoute: async () => ({ points: [] }),
    listArchivedStories: jest.fn(async () => ({
      stories: [create(notes.StorySchema, { id: "s1", createdAt: noon })],
      page,
    })),
    // Of the moments and of the plans, by the same name.
    getCalendar: async ({ month }: { month: number | string }) =>
      typeof month === "number"
        ? create(moments.GetCalendarResponseSchema, { days: [{ date: DAY, momentId: "m1" }] })
        : create(plans.GetCalendarResponseSchema, {
            entries: [
              {
                kind: plans.CalendarEntryKind.PLAN,
                date: DAY,
                title: "カラオケ",
                refId: "p1",
                path: "/plans/p1",
              },
              {
                kind: plans.CalendarEntryKind.PLAN,
                date: "2026-11-20",
                title: "きのう",
                refId: "p2",
              },
            ],
          }),
    listMyVlogs: async () => ({ vlogs: [create(moments.VlogSchema, { id: "c1", mine: true })] }),
    getVlogDayVideo: async () => ({}),
    listMyActivity: jest.fn(async () => ({
      activities: [
        create(feed.ActivitySchema, { id: "a1", summary: "ノートを書いた", occurredAt: noon }),
      ],
      page,
    })),
    ...over,
  };
  const client = { service: () => calls };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "u1", api: client as never });
  jest.mocked(isActive).mockReturnValue(true);
  return calls;
}

const show = (date: string) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <LookbackDayScreen date={date} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );

beforeEach(() => {
  jest.spyOn(Date, "now").mockReturnValue(Date.parse("2026-11-22T03:00:00Z"));
});
afterEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

describe("a day of ふりかえり", () => {
  it("holds everything the person did that day, each opening the thing itself", async () => {
    const calls = serve();
    await show(DAY);
    await fireEvent.press(await screen.findByTestId("archived-story-s1"));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/stories/archive/[storyId]",
      params: { storyId: "s1", date: DAY },
    });
    await fireEvent.press(screen.getByTestId(`day-moment-${DAY}`));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/moments/friends/[momentId]",
      params: { momentId: "m1" },
    });
    await fireEvent.press(screen.getByTestId("vlog-c1"));
    expect(router.push).toHaveBeenLastCalledWith({ pathname: "/vlog/[id]", params: { id: "c1" } });
    expect(screen.getByText("カフェ")).toBeOnTheScreen();
    expect(screen.getByTestId("lookback-plan-p1")).toBeOnTheScreen();
    expect(screen.queryByText("きのう")).toBeNull();
    expect(screen.getByTestId("activity-delete-a1")).toBeOnTheScreen();
    // The log is asked for this day only, on the account's clock.
    expect(calls.listMyActivity).toHaveBeenCalledWith(
      expect.objectContaining({
        from: fromDate(new Date("2026-11-20T15:00:00Z")),
        to: fromDate(new Date("2026-11-21T15:00:00Z")),
      }),
    );
  });

  it("shows the rest of the day when one kind cannot be read, and reads that again", async () => {
    let down = true;
    const calls = serve({
      listArchivedStories: jest.fn(async () => {
        if (down) throw new Error("down");
        return { stories: [create(notes.StorySchema, { id: "s1", createdAt: noon })], page };
      }),
    });
    await show(DAY);
    expect(await screen.findByTestId(`day-moment-${DAY}`)).toBeOnTheScreen();
    expect(screen.queryByTestId("archived-story-s1")).toBeNull();
    down = false;
    await fireEvent.press(screen.getByText("もう一度"));
    await waitFor(() => expect(screen.getByTestId("archived-story-s1")).toBeOnTheScreen());
    expect(calls.listArchivedStories).toHaveBeenCalledTimes(2);
  });

  it("answers at its address and at the history's", () => {
    expect(screenFor("/lookback/2026-11-21")).toBe("/lookback/2026-11-21");
    expect(screenFor("/history/2026-11-21")).toBe("/lookback/2026-11-21");
  });
});
