import { fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import { DayRow } from "../day-row";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
const mockDay = jest.fn();
jest.mock("#/features/stories/day", () => ({ useDayRow: () => mockDay() }));

const reel = (handle: string, unseen: boolean) => ({
  user: { id: `id-${handle}`, handle, displayName: handle },
  posts: [{}, {}],
  unseen,
});

describe("the row of today over the map", () => {
  it("has who posted today, says who is unwatched, and plays them", async () => {
    mockDay.mockReturnValue({ reels: [reel("aoi", true), reel("mio", false)], isPending: false });
    await render(<DayRow />);
    expect(screen.getByTestId("map-day-unseen-aoi")).toBeTruthy();
    expect(screen.queryByTestId("map-day-unseen-mio")).toBeNull();
    await fireEvent.press(screen.getByTestId("map-day-reel-mio"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/stories/of/[userId]",
      params: { userId: "id-mio" },
    });
  });

  it("is not there while the lists are read, or when nobody posted", async () => {
    mockDay.mockReturnValue({ reels: [reel("aoi", true)], isPending: true });
    await render(<DayRow />);
    expect(screen.queryByTestId("map-day-row")).toBeNull();
    mockDay.mockReturnValue({ reels: [], isPending: false });
    await screen.rerender(<DayRow />);
    expect(screen.queryByTestId("map-day-row")).toBeNull();
  });

  it("keeps its room once it was there", async () => {
    mockDay.mockReturnValue({ reels: [reel("aoi", true)], isPending: false });
    await render(<DayRow />);
    mockDay.mockReturnValue({ reels: [], isPending: false });
    await screen.rerender(<DayRow />);
    expect(screen.getByTestId("map-day-row")).toBeTruthy();
    expect(screen.queryByTestId("map-day-reel-aoi")).toBeNull();
  });
});
