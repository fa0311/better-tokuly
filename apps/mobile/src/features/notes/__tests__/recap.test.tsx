import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, create, feed } from "@tokuly/api";
import { router } from "expo-router";
import * as Sharing from "expo-sharing";
import { Dimensions, Share } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { screenFor } from "#/seams/links";
import { testQueryClient } from "#/testing/query";
import { isCurrent, parsePeriod, periodParam, shift, toKind } from "../recap/period";
import { wrap } from "../recap/picture";
import { RecapScreen } from "../recap/recap-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), navigate: jest.fn(), setParams: jest.fn() },
  Stack: { Screen: () => null },
}));
jest.mock("../recap/picture", () => ({
  ...jest.requireActual("../recap/picture"),
  RecapPicture: ({ ref }: { ref: { current: unknown } }) => {
    ref.current = { toDataURL: jest.fn() };
    return null;
  },
}));
jest.mock("#/components/picture-file", () => ({
  pictureFile: jest.fn(async (_picture: unknown, name: string) => `file:///cache/${name}`),
}));

const october = create(feed.RecapSchema, {
  period: feed.RecapPeriod.MONTH,
  title: "2026年10月のまとめ",
  startDate: "2026-10-01",
  endDate: "2026-10-31",
  complete: true,
  activityCount: 42,
  activeDayCount: 12,
  kinds: [{ kind: "note.posted", label: "ノート", count: 30 }],
  bumpCount: 7,
  mostBumpedFriend: { user: { id: "rin", handle: "rin", displayName: "りん" }, count: 5 },
  newFriendCount: 2,
  newFriends: [{ id: "sora", handle: "sora", displayName: "そら" }],
  placeCount: 3,
  placeNames: ["えきまえ公園"],
  regionNames: ["東京都"],
  regionCount: 1,
  busiestDay: { date: "2026-10-10", count: 9 },
  days: [
    { date: "2026-10-10", count: 9 },
    { date: "2026-10-11", count: 1 },
  ],
  highlights: [
    {
      type: feed.RecapHighlightType.MOST_BUMPED_FRIEND,
      text: "いちばんバンプしたのはりんさん！",
      value: 5,
    },
  ],
});

/** Only the card on screen is read out: the others are found as hidden elements. */
const HIDDEN = { includeHiddenElements: true };

type Asked = { period: feed.RecapPeriod; anchorDate: string };

/** The recap service: what was asked, and what it answers (`fail` refuses until `heal()`). */
function serviceOf({ recap = october, fail = false }: { recap?: feed.Recap; fail?: boolean } = {}) {
  const asked: Asked[] & { heal?(): void } = [];
  let failing = fail;
  asked.heal = () => {
    failing = false;
  };
  jest.mocked(api).mockReturnValue({
    service: () => ({
      getRecap: async (request: Asked) => {
        asked.push(request);
        if (failing) throw new ConnectError("down", Code.Unavailable);
        return create(feed.GetRecapResponseSchema, { recap });
      },
    }),
  } as never);
  return asked;
}

async function show(p?: string) {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <RecapScreen p={p} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

beforeEach(() => jest.clearAllMocks());

describe("the recap", () => {
  it("asks for the period of the route and shows its cards", async () => {
    const asked = serviceOf();
    await show("2026-10");
    expect(await screen.findByText("2026年10月のまとめ")).toBeOnTheScreen();
    expect(asked[0]).toMatchObject({ period: feed.RecapPeriod.MONTH, anchorDate: "2026-10-01" });
    // The first card counts up to the number of entries.
    expect(await screen.findByText("42", {}, { timeout: 3000 })).toBeOnTheScreen();
    expect(screen.getByText("12日 Tokulyで遊んだよ！")).toBeOnTheScreen();
    // A finished month does not say it is still going.
    expect(screen.queryByText("まだ途中！ これからもっと増えるよ")).toBeNull();
    // The highlight, what was done most, the friends, the places, the calendar, the share card.
    for (const key of ["intro", "highlight:0", "kinds", "friends", "places", "days", "share"])
      expect(screen.getByTestId(`recap-card-${key}`, HIDDEN)).toBeOnTheScreen();
    expect(screen.getByText("いちばんバンプしたのはりんさん！", HIDDEN)).toBeOnTheScreen();
    expect(screen.getByText("りん", HIDDEN)).toBeOnTheScreen();
    expect(screen.getByText("新しいともだち 2人", HIDDEN)).toBeOnTheScreen();
    expect(screen.getByText("えきまえ公園", HIDDEN)).toBeOnTheScreen();
    expect(screen.getByLabelText("ログがあった日: 12日", HIDDEN)).toBeOnTheScreen();
    expect(screen.getByTestId("recap-dot-0")).toBeSelected();
    expect(screen.getAllByLabelText("カード 7/7")).toHaveLength(1);
  });

  it("has arrows beside the cards on a wide window only, as on the web", async () => {
    serviceOf();
    await show("2026-10");
    await screen.findByText("2026年10月のまとめ");
    expect(screen.queryByTestId("recap-card-next")).toBeNull();

    const phone = Dimensions.get("window");
    await act(async () => Dimensions.set({ window: { ...phone, width: 673, height: 841 } }));
    // The first card has nothing before it.
    expect(screen.getByTestId("recap-card-next")).toBeOnTheScreen();
    expect(screen.queryByTestId("recap-card-previous")).toBeNull();
    await act(async () => Dimensions.set({ window: phone }));
  });

  it("moves to the month before, the next, and to the year", async () => {
    serviceOf();
    await show("2026-10");
    await screen.findByText("2026年10月のまとめ");
    await fireEvent.press(screen.getByTestId("recap-previous"));
    expect(router.setParams).toHaveBeenLastCalledWith({ p: "2026-09" });
    await fireEvent.press(screen.getByTestId("recap-next"));
    expect(router.setParams).toHaveBeenLastCalledWith({ p: "2026-11" });
    await fireEvent.press(screen.getByTestId("recap-kind-year"));
    expect(router.setParams).toHaveBeenLastCalledWith({ p: "2026" });
  });

  it("has nothing after this month", async () => {
    const asked = serviceOf();
    await show();
    await waitFor(() => expect(asked).toHaveLength(1));
    expect(asked[0]?.period).toBe(feed.RecapPeriod.MONTH);
    expect(screen.getByTestId("recap-next")).toBeDisabled();
  });

  it("says when the period is blank and leads to the notes", async () => {
    serviceOf({ recap: create(feed.RecapSchema, { title: "2026年9月のまとめ" }) });
    await show("2026-09");
    expect(await screen.findByText("2026年9月のまとめはまだまっしろ")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("recap-to-notes"));
    expect(router.navigate).toHaveBeenCalledWith("/notes");
  });

  it("offers to read again when the recap cannot be read", async () => {
    const asked = serviceOf({ fail: true });
    await show("2026-10");
    expect(await screen.findByTestId("recap-failed")).toBeOnTheScreen();
    asked.heal?.();
    await fireEvent.press(screen.getByTestId("recap-failed-retry"));
    expect(await screen.findByText("2026年10月のまとめ")).toBeOnTheScreen();
  });

  it("shares the recap as text and as a picture", async () => {
    const share = jest
      .spyOn(Share, "share")
      .mockResolvedValue({ action: "sharedAction", activityType: undefined });
    serviceOf();
    await show("2026-10");
    await screen.findByText("2026年10月のまとめ");
    await fireEvent.press(screen.getByTestId("recap-share", HIDDEN));
    expect(share).toHaveBeenCalledWith({
      title: "2026年10月のまとめ",
      message: "2026年10月のまとめ\nいちばんバンプしたのはりんさん！\n#Tokuly",
    });
    await fireEvent.press(screen.getByTestId("recap-picture", HIDDEN));
    await waitFor(() =>
      expect(Sharing.shareAsync).toHaveBeenCalledWith(
        "file:///cache/tokuly-recap-2026-10.png",
        expect.objectContaining({ mimeType: "image/png" }),
      ),
    );
  });
});

describe("a recap's period", () => {
  const now = new Date(2026, 11, 10);

  it("reads a month, a year, and falls back to this month", () => {
    expect(parsePeriod("2026-10", now)).toMatchObject({ year: 2026, month: 10 });
    expect(parsePeriod("2025", now)).toMatchObject({ year: 2025, month: 0 });
    for (const p of [undefined, "", "2026-13", "abc", "1999", "2026-1"])
      expect(parsePeriod(p, now)).toMatchObject({ year: 2026, month: 12 });
  });

  it("steps across a year's end and knows the current period", () => {
    const december = parsePeriod("2026-12", now);
    expect(shift(december, 1)).toMatchObject({ year: 2027, month: 1 });
    expect(shift(parsePeriod("2026-01", now), -1)).toMatchObject({ year: 2025, month: 12 });
    expect(shift(parsePeriod("2026", now), -1)).toMatchObject({ year: 2025, month: 0 });
    expect(isCurrent(december, now)).toBe(true);
    expect(isCurrent(parsePeriod("2026", now), now)).toBe(true);
    expect(isCurrent(parsePeriod("2026-11", now), now)).toBe(false);
  });

  it("writes the period of the route; this month needs none", () => {
    expect(periodParam(parsePeriod("2026-12", now), now)).toBeUndefined();
    expect(periodParam(parsePeriod("2026-03", now), now)).toBe("2026-03");
    expect(periodParam(parsePeriod("2026", now), now)).toBe("2026");
    // A past year's months start at its December, this year's at this month.
    expect(toKind(parsePeriod("2025", now), "month", now)).toMatchObject({ year: 2025, month: 12 });
    expect(toKind(parsePeriod("2026", now), "month", now)).toMatchObject({ year: 2026, month: 12 });
    expect(toKind(parsePeriod("2026-03", now), "year", now)).toMatchObject({
      year: 2026,
      month: 0,
    });
  });

  it("opens from the server's paths, the notice's included", () => {
    expect(screenFor("/recap")).toBe("/recap");
    expect(screenFor("/recap?p=2026-10")).toBe("/recap?p=2026-10");
    expect(screenFor("/recap/2026-10")).toBe("/recap?p=2026-10");
    expect(screenFor("/recap/2026")).toBe("/recap?p=2026");
  });
});

describe("the picture's lines", () => {
  it("breaks by width and ends a long text in an ellipsis", () => {
    expect(wrap("みじかい", 10, 100, 2)).toEqual(["みじかい"]);
    expect(wrap("あいうえおかきくけこ", 10, 50, 2)).toEqual(["あいうえお", "かきくけこ"]);
    expect(wrap("あいうえおかきくけこさしすせそ", 10, 50, 2)).toEqual(["あいうえお", "かきくけ…"]);
    // A closing mark stays with the line it ends.
    expect(wrap("あいうえ（お）かき", 10, 60, 2)).toEqual(["あいうえ（お）", "かき"]);
  });
});
