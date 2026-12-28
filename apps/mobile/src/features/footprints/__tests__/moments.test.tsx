import { QueryClientProvider } from "@tanstack/react-query";
import { act, render, renderHook, screen, waitFor } from "@testing-library/react-native";
import { create, geo } from "@tokuly/api";
import { currentAccount, isActive } from "#/features/session/account";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import FootprintsBackground from "../background";
import { useNewLevels } from "../level-ups";

jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("#/features/navigation/tabs-under", () => ({ openHref: jest.fn() }));
jest.mock("expo-router", () => ({
  usePathname: () => "/chats",
  useGlobalSearchParams: () => ({}),
}));
let mockKept: string | null = null;
jest.mock("#/features/session/kept", () => ({
  readKeptLevels: async () => mockKept,
  writeKeptLevels: (_session: string, text: string) => {
    mockKept = text;
  },
}));
const mockFrames = new Set<(frame: { body: object }) => void>();
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({
    onFrame: (listener: (frame: { body: object }) => void) => {
      mockFrames.add(listener);
      return () => mockFrames.delete(listener);
    },
  }),
}));

const region = { id: "JP-13", name: { ja: "東京都", en: "Tokyo" } };
const pushed = (newCells: string[], entered?: typeof region) => ({
  body: {
    case: "geo",
    value: create(geo.GeoEventSchema, {
      event: {
        case: "footprintProgress",
        value: create(geo.FootprintProgressSchema, { newCells, newRegion: entered }),
      },
    }),
  },
});

describe("what あしあと celebrates", () => {
  it("tells new cells, and a region entered for the first time with glyphs falling", async () => {
    await render(
      <QueryClientProvider client={testQueryClient()}>
        <FootprintsBackground />
      </QueryClientProvider>,
    );
    const push = (frame: { body: object }) =>
      act(async () => {
        for (const listener of mockFrames) listener(frame);
      });
    await push(pushed(["a", "b"]));
    expect(said).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("celebration", { includeHiddenElements: true })).toBeNull();
    await push(pushed([], region));
    await waitFor(() => expect(said).toHaveBeenCalledTimes(2));
    expect(said.mock.calls[1]?.[0]).toContain("東京都");
    expect(screen.getByTestId("celebration", { includeHiddenElements: true })).toBeTruthy();
  });

  it("tells a level once, and none reached before the first look", async () => {
    jest.mocked(currentAccount).mockReturnValue({ sessionId: "s1", userId: "u1" } as never);
    jest.mocked(isActive).mockReturnValue(true);
    const stats = (cells: bigint) =>
      create(geo.GetFootprintStatsResponseSchema, { totalCellCount: cells });
    const { rerender } = await renderHook(useNewLevels, { initialProps: stats(20n) });
    await waitFor(() => expect(mockKept).toContain("3"));
    expect(said).not.toHaveBeenCalled();
    await rerender(stats(45n));
    await waitFor(() => expect(said).toHaveBeenCalledWith("Lv.4 にレベルアップ！"));
    await rerender(stats(46n));
    await act(async () => {});
    expect(said).toHaveBeenCalledTimes(1);
  });
});
