import type { Timestamp } from "@bufbuild/protobuf/wkt";
import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, fromDate, geo, toDate, toMillis } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { openHref } from "#/features/navigation/tabs-under";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { LookbackDayScreen } from "../../lookback/day-screen";
import { DeleteHistoryScreen } from "../delete-screen";
import { HistoryScreen } from "../history-screen";
import { VisitsList } from "../lists";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
/** What the list of visits was asked for, last one last. */
const visitsAsked: unknown[] = [];
let mockTimeZone = "Asia/Tokyo";
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => ({
    timeZone: mockTimeZone,
    user: { id: "u1", handle: "aoi", displayName: "あおい" },
  }),
}));
let mockRecordHistory = true;
jest.mock("#/features/settings/data", () => ({
  useSettings: () => ({
    data: { privacy: { recordHistory: mockRecordHistory } },
  }),
}));
/** The screen is still in front when its answer comes. */
let mockInFront = true;
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn() },
  useNavigation: () => ({ isFocused: () => mockInFront }),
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

// Sunday 22 November 2026, 12:00 in Tokyo.
const NOW = Date.parse("2026-11-22T03:00:00Z");
const at = (iso: string) => fromDate(new Date(iso));

const cafe = create(geo.VisitSchema, {
  id: "v1",
  name: "カフェ",
  center: { lat: 35.66, lng: 139.7 },
  arrivedAt: at("2026-11-22T01:00:00Z"),
  departedAt: at("2026-11-22T02:00:00Z"),
  durationSeconds: 3600n,
});
const school = create(geo.VisitSchema, {
  id: "v2",
  name: "がっこう",
  center: { lat: 35.68, lng: 139.72 },
  arrivedAt: at("2026-11-21T23:00:00Z"),
  departedAt: at("2026-11-22T00:30:00Z"),
  durationSeconds: 5400n,
});

interface Deletion {
  from?: Timestamp;
  to?: Timestamp;
  includeFootprints: boolean;
}

/**
 * One account's history service. `switchOnWrite` answers every write only
 * after the person switched to another account. What was written is listed.
 */
function historyOf({
  switchOnWrite = false,
  emptyDays = false,
  holdWrites = false,
  points = [] as geo.RoutePoint[],
} = {}) {
  let switched = false;
  const written: { name: string; request: unknown; answer(): void }[] = [];
  const write = <T,>(name: string, request: unknown, answer: T) =>
    new Promise<T>((resolve) => {
      written.push({ name, request, answer: () => resolve(answer) });
      if (switchOnWrite) switched = true;
      if (!holdWrites) resolve(answer);
    });
  const routes: { from?: Timestamp; to?: Timestamp }[] = [];
  const client = {
    service: () => ({
      listActiveDays: async () => ({
        days: emptyDays
          ? []
          : [
              create(geo.DaySummarySchema, {
                date: "2026-11-21",
                distanceMeters: 3200,
                visitCount: 2,
              }),
            ],
      }),
      getDay: async ({ date }: { date: string }) =>
        create(
          geo.GetDayResponseSchema,
          emptyDays
            ? {}
            : {
                summary: { date, distanceMeters: 3200, visitCount: 2, newCellCount: 4 },
                visits: [cafe, school],
                friendsMet: [{ id: "u2", handle: "mio", displayName: "みお" }],
                memo: { text: "たのしかった", photos: [{ assetId: "p1" }] },
                pathPolyline: "_p~iF~ps|U_ulLnnqC",
              },
        ),
      getRoute: async (request: { from?: Timestamp; to?: Timestamp }) => {
        routes.push(request);
        return { points };
      },
      listVisits: async (request: unknown) => {
        visitsAsked.push(request);
        return { visits: [cafe], page: { nextCursor: "" } };
      },
      listNights: async () => ({ nights: [], page: { nextCursor: "" } }),
      getStats: async () => create(geo.GetStatsResponseSchema, {}),
      listMyPlaces: async () => ({ places: [{ id: "pl1", name: "カフェ" }] }),
      // The other kinds a day can hold.
      listArchivedStories: async () => ({ stories: [], page: { nextCursor: "" } }),
      getCalendar: async () => ({ days: [], entries: [] }),
      listMyVlogs: async () => ({ vlogs: [] }),
      listMyActivity: async () => ({ activities: [], page: { nextCursor: "" } }),
      setDayMemo: (request: unknown) =>
        write("memo", request, { memo: { text: "あめだった", photos: [{ assetId: "p1" }] } }),
      deleteHistory: (request: Deletion) => write("delete", request, {}),
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "u1", api: client as never });
  jest.mocked(isActive).mockImplementation(() => !switched);
  return Object.assign(written, { routes });
}

let queryClient: QueryClient;

async function show(children: ReactNode) {
  queryClient = testQueryClient({ defaultOptions: { queries: { retry: false } } });
  const tree = (content: ReactNode) => (
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={queryClient}>{content}</QueryClientProvider>
    </SafeAreaProvider>
  );
  const shown = await render(tree(children));
  return {
    close: () => shown.unmount(),
    again: (content: ReactNode) => shown.rerender(tree(content)),
  };
}

beforeEach(() => {
  jest.spyOn(Date, "now").mockReturnValue(NOW);
});
afterEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
  mockRecordHistory = true;
  mockTimeZone = "Asia/Tokyo";
});

describe("the history screen", () => {
  it("marks the days with something on the account's calendar and opens them", async () => {
    historyOf();
    await show(<HistoryScreen />);
    expect(await screen.findByTestId("history-month-totals")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("history-calendar-2026-11-21"));
    expect(router.push).toHaveBeenCalledWith("/lookback/2026-11-21");
    expect(screen.queryByTestId("history-recording-off")).toBeNull();
  });

  it("says when the account keeps no history", async () => {
    mockRecordHistory = false;
    historyOf();
    await show(<HistoryScreen />);
    expect(screen.getByTestId("history-recording-off")).toBeTruthy();
  });

  it("leads on while this month is empty, and only says so of an earlier one", async () => {
    historyOf({ emptyDays: true });
    await show(<HistoryScreen />);
    expect(await screen.findByTestId("nothing-history")).toBeTruthy();
    expect(screen.getByTestId(/^fill-/)).toBeTruthy();
    await fireEvent.press(screen.getByTestId("history-calendar-previous"));
    expect(await screen.findByText("この月のきろくはないよ")).toBeTruthy();
    expect(screen.queryByTestId("nothing-history")).toBeNull();
  });

  it("lists the visits, each leading to its day", async () => {
    historyOf();
    await show(<HistoryScreen />);
    await fireEvent.press(screen.getByTestId("history-tab-visits"));
    await fireEvent.press(await screen.findByTestId("visit-open-day-v1"));
    expect(router.push).toHaveBeenCalledWith("/lookback/2026-11-22");
  });
});

describe("a day", () => {
  it("tells the day in order on the account's clock: the visits, the move between them, who was met", async () => {
    historyOf();
    await show(<LookbackDayScreen date="2026-11-22" />);
    expect(await screen.findByTestId("history-day-map")).toBeTruthy();
    expect(screen.getByText("がっこう")).toBeTruthy();
    // 08:00 to 09:30 Tokyo time, then the café.
    expect(screen.getByText(/08:00–09:30/)).toBeTruthy();
    expect(screen.getByText(/10:00–11:00/)).toBeTruthy();
    expect(screen.getByText("1人のともだちと会ったよ！")).toBeTruthy();
  });

  it("plays the day from its page as on the map, and leads to that day there", async () => {
    const points = [at("2026-11-22T00:30:00Z"), at("2026-11-22T01:00:00Z")].map((recordedAt, n) =>
      create(geo.RoutePointSchema, {
        position: { lat: 35.68 + n / 100, lng: 139.72 },
        recordedAt,
      }),
    );
    historyOf({ points });
    await show(<LookbackDayScreen date="2026-11-22" />);
    const time = await screen.findByTestId("replay-time");
    // All of today so far, at rest.
    expect(time).toHaveTextContent(/11:59|12:00/);
    expect(screen.getByLabelText("再生")).toBeTruthy();
    await fireEvent(screen.getByTestId("replay-slider"), "valueChange", 9 * 60 + 45);
    expect(time).toHaveTextContent("09:45");
    expect(screen.getByTestId("history-day-me")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("再生"));
    expect(screen.getByLabelText("一時停止")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("lookback-day-on-map"));
    expect(jest.mocked(openHref)).toHaveBeenCalledWith("/map?panel=replay&day=2026-11-22");
  });

  it("saves the memo as the account, keeping its photos", async () => {
    const written = historyOf();
    await show(<LookbackDayScreen date="2026-11-22" />);
    await fireEvent.changeText(await screen.findByTestId("history-memo"), "あめだった");
    await fireEvent.press(screen.getByTestId("history-memo-save"));
    await waitFor(() => expect(written).toHaveLength(1));
    expect(written[0]?.request).toMatchObject({
      date: "2026-11-22",
      text: "あめだった",
      photoAssetIds: ["p1"],
    });
  });
});

describe("the visits", () => {
  it("are asked for by place, and by days of one's own", async () => {
    historyOf();
    await show(<VisitsList />);
    await fireEvent.press(await screen.findByTestId("history-visits-place"));
    await fireEvent.press(screen.getByTestId("history-visits-place-pl1"));
    await waitFor(() => expect(visitsAsked.at(-1)).toMatchObject({ placeId: "pl1" }));
    await fireEvent.press(screen.getByTestId("history-visits-period-custom"));
    // Both days are today until others are chosen: from its midnight to the next.
    await waitFor(() => {
      const { from, to } = visitsAsked.at(-1) as geo.ListVisitsRequest;
      expect(toMillis(to) - toMillis(from)).toBe(24 * 60 * 60 * 1000);
    });
  });
});

describe("a day's memo", () => {
  it("lets go of a photo taken out of it", async () => {
    const written = historyOf();
    await show(<LookbackDayScreen date="2026-11-22" />);
    await fireEvent.press(await screen.findByLabelText("はずす"));
    await fireEvent.press(screen.getByTestId("history-memo-save"));
    await waitFor(() => expect(written).toHaveLength(1));
    expect(written[0]?.request).toMatchObject({ photoAssetIds: [] });
  });
});

describe("a day, when the account's settings change", () => {
  it("reads the route again for the day of the account's new time zone", async () => {
    const { routes } = historyOf();
    const { again } = await show(<LookbackDayScreen date="2026-11-22" />);
    await screen.findByTestId("history-day-map");
    expect(toDate(routes[0]?.from)?.toISOString()).toBe("2026-11-21T15:00:00.000Z");
    mockTimeZone = "America/Los_Angeles";
    await again(<LookbackDayScreen date="2026-11-22" />);
    await waitFor(() => expect(routes).toHaveLength(2));
    expect(toDate(routes[1]?.from)?.toISOString()).toBe("2026-11-22T08:00:00.000Z");
    expect(toDate(routes[1]?.to)?.toISOString()).toBe("2026-11-23T08:00:00.000Z");
  });

  it("does not promise that today will be kept while the account keeps no history", async () => {
    mockRecordHistory = false;
    historyOf({ emptyDays: true });
    await show(<LookbackDayScreen date="2026-11-22" />);
    expect(await screen.findByTestId("history-recording-off")).toBeTruthy();
    expect(screen.queryByText(/ここに残るよ/)).toBeNull();
  });
});

describe("deleting history", () => {
  beforeEach(() => {
    mockInFront = true;
  });

  it("says at the last day that it is before the first, and still deletes everything", async () => {
    const written = historyOf();
    await show(<DeleteHistoryScreen />);
    await fireEvent.press(screen.getByTestId("history-delete-to-previous"));
    expect(await screen.findByText("期間を正しくえらんでね")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("history-delete-confirm"));
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(written).toHaveLength(0);
    // The other day answers it.
    await fireEvent.press(screen.getByTestId("history-delete-from-previous"));
    await waitFor(() => expect(screen.queryByText("期間を正しくえらんでね")).toBeNull());

    // Days that say nothing any more stand in the way of nothing.
    await fireEvent.press(screen.getByTestId("history-delete-to-previous"));
    await fireEvent.press(screen.getByTestId("history-delete-scope-all"));
    await fireEvent.press(screen.getByTestId("history-delete-confirm"));
    await fireEvent.press(await screen.findByTestId("history-delete-sure-confirm"));
    await waitFor(() => expect(written).toHaveLength(1));
    expect(written[0]?.request).not.toHaveProperty("from");
  });

  it("deletes a range from the first day's midnight to the end of the last, on the account's calendar", async () => {
    const written = historyOf();
    await show(<DeleteHistoryScreen />);
    await fireEvent.press(screen.getByTestId("history-delete-from-previous"));
    await fireEvent(screen.getByTestId("history-delete-footprints"), "valueChange", true);
    await fireEvent.press(screen.getByTestId("history-delete-confirm"));
    await waitFor(() => expect(written).toHaveLength(1));
    const request = written[0]?.request as Deletion;
    expect(toDate(request.from)?.toISOString()).toBe("2026-11-20T15:00:00.000Z");
    expect(toDate(request.to)?.toISOString()).toBe("2026-11-22T15:00:00.000Z");
    expect(request.includeFootprints).toBe(true);
    expect(router.back).toHaveBeenCalled();
  });

  it("deletes everything when asked, and forgets every cached answer about history, footprints and places", async () => {
    const written = historyOf();
    await show(<DeleteHistoryScreen />);
    queryClient.setQueryData(["geo", "footprints", "stats", ""], { totalCellCount: 9 });
    queryClient.setQueryData(["geo", "places", "mine"], { places: [] });
    await fireEvent.press(screen.getByTestId("history-delete-scope-all"));
    await fireEvent.press(screen.getByTestId("history-delete-confirm"));
    await fireEvent.press(screen.getByTestId("history-delete-sure-confirm"));
    await waitFor(() => expect(written).toHaveLength(1));
    expect(written[0]?.request).toEqual({ includeFootprints: false });
    await waitFor(() =>
      expect(queryClient.getQueryData(["geo", "footprints", "stats", ""])).toBeUndefined(),
    );
    expect(queryClient.getQueryData(["geo", "places", "mine"])).toBeUndefined();
  });

  it("asks a second time before everything goes, and sends nothing until then", async () => {
    const written = historyOf();
    await show(<DeleteHistoryScreen />);
    await fireEvent.press(screen.getByTestId("history-delete-scope-all"));
    await fireEvent.press(screen.getByTestId("history-delete-confirm"));
    expect(screen.getByText("ちょっと待って！")).toBeTruthy();
    expect(screen.getByText("ぜんぶ消すと、もとに戻せないよ。本当に消す？")).toBeTruthy();
    expect(screen.queryByTestId("history-delete-confirm")).toBeNull();

    // Cancel, or picking days instead, goes back to the first question.
    await fireEvent.press(screen.getByTestId("history-delete-sure-cancel"));
    expect(screen.queryByTestId("history-delete-sure")).toBeNull();
    await fireEvent.press(screen.getByTestId("history-delete-confirm"));
    await fireEvent.press(screen.getByTestId("history-delete-scope-range"));
    expect(screen.queryByTestId("history-delete-sure")).toBeNull();
    await fireEvent.press(screen.getByTestId("history-delete-scope-all"));
    expect(screen.queryByTestId("history-delete-sure")).toBeNull();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(written).toHaveLength(0);
  });

  it("answered after an account switch, does nothing to the next account's screens", async () => {
    const written = historyOf({ switchOnWrite: true });
    await show(<DeleteHistoryScreen date="2026-11-21" />);
    queryClient.setQueryData(["geo", "places", "mine"], { places: [] });
    await fireEvent.press(screen.getByTestId("history-delete-confirm"));
    await waitFor(() => expect(written).toHaveLength(1));
    expect(router.back).not.toHaveBeenCalled();
    expect(said).not.toHaveBeenCalled();
    expect(queryClient.getQueryData(["geo", "places", "mine"])).toEqual({ places: [] });
  });

  it("does not bring back a day that was being read while it was deleted", async () => {
    const written = historyOf({ holdWrites: true });
    await show(<DeleteHistoryScreen date="2026-11-21" />);
    const key = ["geo", "history", "day", "2026-11-21", "Asia/Tokyo"];
    let answerRead = (_day: unknown) => {};
    const read = queryClient
      .fetchQuery({
        queryKey: key,
        queryFn: () => new Promise((resolve) => (answerRead = resolve)),
      })
      .catch(() => undefined);
    await fireEvent.press(screen.getByTestId("history-delete-confirm"));
    await waitFor(() => expect(written).toHaveLength(1));
    written[0]?.answer();
    await waitFor(() => expect(router.back).toHaveBeenCalled());
    answerRead(create(geo.GetDayResponseSchema, { visits: [cafe] }));
    await read;
    expect(queryClient.getQueryData<geo.GetDayResponse>(key)?.visits).toEqual([]);
  });

  it("closed before the answer, still forgets the cache but leaves the person's screen alone", async () => {
    const written = historyOf({ holdWrites: true });
    const { close } = await show(<DeleteHistoryScreen date="2026-11-21" />);
    queryClient.setQueryData(["geo", "places", "mine"], { places: [] });
    await fireEvent.press(screen.getByTestId("history-delete-confirm"));
    await waitFor(() => expect(written).toHaveLength(1));
    await close();
    mockInFront = false;
    written[0]?.answer();
    await waitFor(() => expect(said).toHaveBeenCalled());
    expect(queryClient.getQueryData(["geo", "places", "mine"])).toBeUndefined();
    expect(router.back).not.toHaveBeenCalled();
  });

  it("cannot be sent a second time once it went through", async () => {
    const written = historyOf();
    await show(<DeleteHistoryScreen />);
    await fireEvent.press(screen.getByTestId("history-delete-scope-all"));
    await fireEvent.press(screen.getByTestId("history-delete-confirm"));
    await fireEvent.press(screen.getByTestId("history-delete-sure-confirm"));
    await waitFor(() => expect(router.back).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.getByTestId("history-delete-sure-confirm")).toBeDisabled());
    await fireEvent.press(screen.getByTestId("history-delete-sure-confirm"));
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(written).toHaveLength(1);
    expect(router.back).toHaveBeenCalledTimes(1);
  });
});
