import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, feed, fromDate, geo, moments, notes, plans } from "@tokuly/api";
import type { LookbackSearch } from "@tokuly/core/lookback";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { screenFor } from "#/seams/links";
import { answerNextConfirm, pendingConfirms, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { LookbackScreen } from "../month-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => ({
    timeZone: "Asia/Tokyo",
    user: { id: "u1", handle: "aoi", displayName: "あおい" },
  }),
}));
let mockRecordHistory = true;
jest.mock("#/features/settings/data", () => ({
  useSettings: () => ({ data: { privacy: { recordHistory: mockRecordHistory } } }),
}));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn() },
  useNavigation: () => ({ isFocused: () => true }),
  Stack: jest.requireActual("#/testing/header").Stack,
}));

const DAY = "2026-11-21";
const noon = fromDate(new Date("2026-11-21T03:00:00Z"));
const page = { nextCursor: "" };

/** A month with one full day; what each call was asked. `switchFirst`: another account answers a write. */
function serve(over: Record<string, unknown> = {}, { switchFirst = false } = {}) {
  let switched = false;
  let log = ["a1", "a2"];
  const calls = {
    getStoryCalendar: jest.fn(async () => ({
      days: [create(notes.StoryDaySchema, { date: DAY, storyCount: 2 })],
    })),
    // Of the moments and of the plans, by the same name.
    getCalendar: jest.fn(async ({ month }: { month: number | string }) =>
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
            ],
          }),
    ),
    getVlogCalendar: jest.fn(async () => ({
      days: [create(moments.VlogDaySchema, { date: DAY, count: 3 })],
    })),
    listActiveDays: jest.fn(async () => ({
      days: [
        create(geo.DaySummarySchema, { date: DAY, distanceMeters: 3200, visitCount: 1 }),
        create(geo.DaySummarySchema, { date: "2026-11-20", distanceMeters: 800 }),
      ],
    })),
    getRecap: jest.fn(async () => ({
      recap: create(feed.RecapSchema, { days: [{ date: DAY, count: 4 }] }),
    })),
    listArchivedStories: jest.fn(async () => ({
      stories: [
        create(notes.StorySchema, { id: "s1", title: "記憶a", createdAt: noon }),
        create(notes.StorySchema, { id: "s2", highlighted: true, expired: true, createdAt: noon }),
      ],
      page,
    })),
    listVisits: async () => ({ visits: [], page }),
    listNights: jest.fn(async () => ({ nights: [], page })),
    listMyPlaces: async () => ({ places: [] }),
    listMyActivity: async () => ({
      activities: log.map((id) =>
        create(feed.ActivitySchema, {
          id,
          summary: "ノートを投稿しました",
          audience: feed.ActivityAudience.FRIENDS,
          occurredAt: noon,
        }),
      ),
      page,
    }),
    getActivityPreferences: async () => ({ kinds: [] }),
    deleteActivity: jest.fn(async ({ activityId }: { activityId: string }) => {
      if (switchFirst) switched = true;
      else log = log.filter((id) => id !== activityId);
      return {};
    }),
    ...over,
  };
  const client = { service: () => calls };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "u1", api: client as never });
  jest.mocked(isActive).mockImplementation(() => !switched);
  return calls;
}

const show = (search: LookbackSearch = {}) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <LookbackScreen {...search} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );

beforeEach(() => {
  jest.spyOn(Date, "now").mockReturnValue(Date.parse("2026-11-22T03:00:00Z"));
});
afterEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
  mockRecordHistory = true;
});

describe("ふりかえり", () => {
  it("marks every kind a day holds on one month, and a day opens to all of them", async () => {
    serve();
    await show();
    const row = await screen.findByTestId(`lookback-row-${DAY}`);
    expect(row).toHaveTextContent(/カラオケ/);
    expect(row).toHaveTextContent(/Vlog 3/);
    expect(screen.getByLabelText("11月21日: 記憶・瞬間・Vlog・ルート・訪問・予定・ログ")).toBe(
      screen.getByTestId(`lookback-month-${DAY}`),
    );
    await fireEvent.press(screen.getByTestId(`lookback-month-${DAY}`));
    expect(router.push).toHaveBeenLastCalledWith(`/lookback/${DAY}`);
    // A day with nothing opens as well: a memo can be written there.
    await fireEvent.press(screen.getByTestId("lookback-month-2026-11-03"));
    expect(router.push).toHaveBeenLastCalledWith("/lookback/2026-11-03");
  });

  it("leaves one kind, and asks only for that", async () => {
    const calls = serve();
    await show({ kind: "vlog" });
    expect(await screen.findByTestId(`lookback-row-${DAY}`)).toBeOnTheScreen();
    expect(screen.queryByTestId("lookback-row-2026-11-20")).toBeNull();
    expect(calls.getStoryCalendar).not.toHaveBeenCalled();
    expect(calls.listActiveDays).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("lookback-new-vlog"));
    expect(router.push).toHaveBeenLastCalledWith("/vlog/new");

    await fireEvent.press(screen.getByTestId("lookback-kind-moment"));
    await fireEvent.press(await screen.findByTestId(`day-moment-${DAY}`));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/moments/friends/[momentId]",
      params: { momentId: "m1" },
    });
  });

  it("keeps every story, with its marks, and opens one in the viewer", async () => {
    serve();
    await show({ kind: "story" });
    expect(await screen.findByText("記憶a")).toBeOnTheScreen();
    expect(screen.getByText("公開中")).toBeOnTheScreen();
    expect(screen.getByText("ハイライト")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("archived-story-s2"));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/stories/archive/[storyId]",
      params: { storyId: "s2", date: "" },
    });
    await fireEvent.press(screen.getByTestId("lookback-new-story"));
    expect(router.push).toHaveBeenLastCalledWith("/stories/new");
  });

  it("opens the nights of the visits", async () => {
    const calls = serve();
    await show({ kind: "visit", nights: true });
    await waitFor(() => expect(calls.listNights).toHaveBeenCalled());
    expect(await screen.findByTestId("history-nights-away")).toBeOnTheScreen();
  });

  it("shows what could be read when one kind could not, and reads that again", async () => {
    let down = true;
    serve({
      getVlogCalendar: jest.fn(async () => {
        if (down) throw new Error("down");
        return { days: [create(moments.VlogDaySchema, { date: DAY, count: 3 })] };
      }),
    });
    await show();
    expect(await screen.findByTestId(`lookback-row-${DAY}`)).not.toHaveTextContent(/Vlog/);
    down = false;
    await fireEvent.press(screen.getByText("もう一度"));
    await waitFor(() =>
      expect(screen.getByTestId(`lookback-row-${DAY}`)).toHaveTextContent(/Vlog 3/),
    );
  });

  it("leads on while this month is empty, and only says so of an earlier one", async () => {
    mockRecordHistory = false;
    serve({ listActiveDays: async () => ({ days: [] }) });
    await show({ kind: "route" });
    expect(await screen.findByTestId("nothing-history")).toBeOnTheScreen();
    expect(screen.getByTestId("history-recording-off")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("lookback-month-previous"));
    expect(await screen.findByText("この月のきろくはないよ")).toBeOnTheScreen();
    expect(screen.queryByTestId("nothing-history")).toBeNull();
  });
});

describe("one's own log", () => {
  it("lists the entries by day, with who sees them, and deletes one", async () => {
    const calls = serve();
    await show({ kind: "log" });
    expect(await screen.findByTestId("activity-a1")).toHaveTextContent(/ともだち/);
    await fireEvent.press(screen.getByTestId("activity-delete-a1"));
    await waitFor(() => expect(pendingConfirms()[0]?.send).toBeDefined());
    await answerNextConfirm(true);
    await waitFor(() => expect(screen.queryByTestId("activity-a1")).toBeNull());
    expect(calls.deleteActivity).toHaveBeenCalledWith({ activityId: "a1" });
    expect(said).toHaveBeenCalledWith("ログを消したよ");
  });

  it("keeps the entry when the account changed while it was being deleted", async () => {
    const calls = serve({}, { switchFirst: true });
    await show({ kind: "log" });
    await fireEvent.press(await screen.findByTestId("activity-delete-a1"));
    await answerNextConfirm(true);
    await waitFor(() => expect(calls.deleteActivity).toHaveBeenCalled());
    expect(screen.getByTestId("activity-a1")).toBeOnTheScreen();
    expect(said).not.toHaveBeenCalled();
  });
});

describe("the earlier addresses", () => {
  it("lead to ふりかえり with their kind chosen", () => {
    for (const [from, to] of [
      ["/lookback?kind=plan", "/lookback?kind=plan"],
      ["/stories/archive", "/lookback?kind=story"],
      ["/moments/calendar?month=2026-10", "/lookback?kind=moment&month=2026-10"],
      ["/vlog", "/vlog"],
      ["/history", "/lookback?kind=route"],
      ["/activity", "/lookback?kind=log"],
      ["/activity?tab=friends", "/activity?tab=friends"],
      ["/recap/2026-10", "/recap?p=2026-10"],
    ])
      expect(screenFor(from!)).toBe(to);
    expect(screenFor("/vlog?tab=mine")).toMatch(/^\/lookback\?kind=vlog/);
    expect(screenFor(`/vlog?tab=mine&day=${DAY}`)).toMatch(new RegExp(`^/lookback/${DAY}`));
    expect(screenFor("/history?tab=stats")).toMatch(/^\/recap\?chapter=numbers/);
    for (const year of ["/moments/year", "/moments/recap"])
      expect(screenFor(year)).toMatch(/^\/recap\?p=\d{4}&chapter=moments$/);
    expect(screenFor("/history?tab=visits")).toMatch(/^\/lookback\?kind=visit/);
    expect(screenFor("/history?tab=nights")).toMatch(/^\/lookback\?kind=visit&nights=1/);
  });
});
