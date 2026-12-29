import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, create, fromDate, geo, identity } from "@tokuly/api";
import { type ReactNode, useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { SheetHost } from "#/components/sheet";
import { currentAccount, isActive } from "#/features/session/account";
import { api, profileClient } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import links from "../links";
import { MyNumbers, type NumbersPart, PersonNumbers } from "../numbers";

jest.mock("#/lib/api", () => ({
  api: jest.fn(),
  apiWith: jest.fn(),
  authClient: jest.fn(),
  profileClient: jest.fn(),
}));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("#/features/session/store", () => ({
  useMe: () => ({ timeZone: "Asia/Tokyo", user: { id: "me" } }),
}));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn(), navigate: jest.fn() },
}));

const tokyo = create(geo.RegionSchema, {
  id: "JP-13",
  kind: geo.RegionKind.ADMIN1,
  name: { ja: "東京都", en: "Tokyo" },
  countryCode: "JP",
});

/**
 * One account's footprint service; `switchOnSeen` lets another account take
 * over while the recap is marked seen, `boardDown` fails the ranking,
 * `statsWithheld` keeps the numbers from this viewer.
 */
function footprintsOf({
  cells = 125,
  switchOnSeen = false,
  boardDown = false,
  statsWithheld = false,
} = {}) {
  let switched = false;
  let seen = false;
  const asked: unknown[] = [];
  const client = {
    service: () => ({
      getStats: async (request: unknown) => {
        asked.push(request);
        if (statsWithheld) throw new ConnectError("footprints are private", Code.PermissionDenied);
        return create(geo.GetFootprintStatsResponseSchema, {
          totalCellCount: BigInt(cells),
          countryCount: 1,
          world: { exploredKm2: 3.2 },
          regions: cells
            ? [{ region: tokyo, percent: 0.24, cellCount: BigInt(cells), exploredKm2: 3.2 }]
            : [],
        });
      },
      getProfile: async (request: unknown) => {
        asked.push({ profile: request });
        return create(identity.GetProfileResponseSchema, {
          profile: { user: { id: "u2", handle: "mio", displayName: "みお" } },
        });
      },
      getLeaderboard: async (request: unknown) => {
        asked.push({ board: request });
        if (boardDown) throw new ConnectError("no network", Code.Unavailable);
        return create(geo.GetLeaderboardResponseSchema, {
          entries: [
            {
              rank: 1,
              user: { id: "u2", handle: "mio", displayName: "みお" },
              percent: 0.5,
              cellCount: 300n,
            },
            {
              rank: 2,
              user: { id: "me", handle: "me", displayName: "わたし" },
              percent: 0.24,
              cellCount: 125n,
            },
          ],
        });
      },
      getRecap: async ({ markSeen }: { markSeen: boolean }) => {
        asked.push({ markSeen });
        if (markSeen && switchOnSeen) switched = true;
        const fresh = !seen;
        if (markSeen) seen = true;
        return create(geo.GetRecapResponseSchema, {
          newCellCount: fresh ? 12n : 0n,
          distanceMeters: 1500,
          // 2 May, 05:00 in Tokyo.
          since: fromDate(new Date("2026-05-01T20:00:00Z")),
        });
      },
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  jest.mocked(profileClient).mockReturnValue(client.service() as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "me", api: client as never });
  jest.mocked(isActive).mockImplementation(() => !switched);
  return asked;
}

async function show(children: ReactNode) {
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
        {children}
        <SheetHost />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

const onPerson = jest.fn();
/** One's own numbers, turned as the sheet of the map turns them. */
function Mine({ first = "record" }: { first?: NumbersPart }) {
  const [part, setPart] = useState(first);
  return <MyNumbers part={part} onPart={setPart} onPerson={onPerson} />;
}

afterEach(() => jest.clearAllMocks());

describe("one's own footprints in numbers", () => {
  it("shows the level and the region known best", async () => {
    const asked = footprintsOf();
    await show(<Mine />);
    // 125 cells: Lv.6 (5·25 = 125), a townie.
    expect(await screen.findByText("6")).toBeTruthy();
    expect(screen.getByText("まちの探検家")).toBeTruthy();
    expect(screen.getByText("東京都を 0.24% 開拓した！")).toBeTruthy();
    // Only the account's own numbers are asked for.
    expect(asked).toContainEqual({ userId: "" });
  });

  it("leads from a region to its ranking, and from a person there to their footprints", async () => {
    const asked = footprintsOf();
    await show(<Mine first="regions" />);
    await fireEvent.press(await screen.findByTestId("footprints-region-JP-13"));
    await fireEvent.press(await screen.findByTestId("ranking-mio"));
    expect(asked).toContainEqual({ board: expect.objectContaining({ regionId: "JP-13" }) });
    expect(onPerson).toHaveBeenCalledWith("u2");
  });

  it("starts in the fog before anything is uncovered", async () => {
    footprintsOf({ cells: 0 });
    await show(<Mine />);
    expect(await screen.findByText("まだ霧の中…!")).toBeTruthy();
  });

  it("dates the recap on the account's calendar, not the phone's", async () => {
    footprintsOf();
    await show(<Mine />);
    await fireEvent.press(await screen.findByTestId("footprints-recap-teaser"));
    expect(screen.getByText(/5月2日 から/)).toBeTruthy();
  });

  it("rains over the report of new cells, and not over one with nothing new", async () => {
    footprintsOf();
    await show(<Mine />);
    await fireEvent.press(await screen.findByTestId("footprints-recap-teaser"));
    const drawn = { includeHiddenElements: true };
    expect(await screen.findByTestId("celebration", drawn)).toBeTruthy();
    await fireEvent.press(screen.getByTestId("sheet-outside"));
    await waitFor(() => expect(screen.queryByTestId("footprints-recap-teaser")).toBeNull());
    await fireEvent.press(screen.getByTestId("footprints-recap-open"));
    await screen.findByTestId("nothing-footprintsRecap");
    expect(screen.queryByTestId("celebration", drawn)).toBeNull();
  });

  it("says when the ranking cannot be read, instead of calling the account alone", async () => {
    footprintsOf({ boardDown: true });
    await show(<Mine first="ranking" />);
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.queryByText("まだ誰もいないよ")).toBeNull();
    expect(screen.queryByText("ともだちを追加")).toBeNull();
  });

  it("marks the report seen as it is closed, and keeps its button", async () => {
    const asked = footprintsOf();
    await show(<Mine />);
    await fireEvent.press(await screen.findByTestId("footprints-recap-teaser"));
    expect(asked).not.toContainEqual({ markSeen: true });
    await fireEvent.press(await screen.findByTestId("sheet-outside"));
    await waitFor(() => expect(screen.queryByTestId("footprints-recap-teaser")).toBeNull());
    expect(asked).toContainEqual({ markSeen: true });
    await fireEvent.press(screen.getByTestId("footprints-recap-open"));
    expect(await screen.findByTestId("nothing-footprintsRecap")).toBeTruthy();
  });

  it("leaves the report alone when another account took over meanwhile", async () => {
    footprintsOf({ switchOnSeen: true });
    await show(<Mine />);
    await fireEvent.press(await screen.findByTestId("footprints-recap-open"));
    await fireEvent.press(await screen.findByTestId("sheet-outside"));
    await waitFor(() => expect(currentAccount).toHaveBeenCalled());
    expect(screen.getByTestId("footprints-recap-teaser")).toBeTruthy();
  });
});

describe("a friend's footprints in numbers", () => {
  it("are theirs", async () => {
    const asked = footprintsOf();
    await show(<PersonNumbers userId="u2" />);
    expect(await screen.findByText("125 マス開拓中！")).toBeTruthy();
    expect(screen.getByTestId("footprints-regions")).toBeTruthy();
    expect(asked).toContainEqual({ userId: "u2" });
  });
});

describe("a friend who keeps their footprints", () => {
  it("says they are secret, not that there are none", async () => {
    footprintsOf({ statsWithheld: true });
    await show(<PersonNumbers userId="u2" />);
    expect(await screen.findByText("みおのあしあとはひみつ")).toBeTruthy();
    expect(screen.queryByText("みおのあしあとはまだないみたい")).toBeNull();
  });
});

describe("footprint links", () => {
  it("open the own and a friend's footprints on the map", () => {
    const [own] = links;
    expect(own?.screen("/footprints".match(own.path)!, "/footprints")).toBe("/map?footprints=me");
    expect(own?.screen("/footprints".match(own.path)!, "/footprints?user=u2")).toBe(
      "/map?footprints=u2",
    );
  });
});
