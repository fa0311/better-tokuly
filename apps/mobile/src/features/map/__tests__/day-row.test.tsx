import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import { Text } from "react-native";
import { useDayRowOver } from "../day-row";
import { useSharing } from "../sharing";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
const mockDay = jest.fn();
jest.mock("#/features/stories/day", () => ({ useDayRow: () => mockDay() }));
const mockSos = jest.fn(() => false);
jest.mock("../data", () => ({
  ...jest.requireActual("../data"),
  useActiveSos: () => ({ data: { friends: mockSos() ? [{}] : [] } }),
}));

/** The top of the map: the row, and what is said of what stands under it. */
function DayRow() {
  const { row, held } = useDayRowOver();
  return (
    <>
      {row}
      <Text>{held ? "held" : "seen"}</Text>
    </>
  );
}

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

  it("holds what is under it until it is known whether the row is there", async () => {
    mockDay.mockReturnValue({ reels: [], isPending: true });
    await render(<DayRow />);
    expect(screen.getByText("held")).toBeTruthy();
    mockDay.mockReturnValue({ reels: [reel("aoi", true)], isPending: false });
    await screen.rerender(<DayRow />);
    expect(screen.getByText("seen")).toBeTruthy();
    expect(screen.getByTestId("map-day-row")).toBeTruthy();
    // Read again: what is seen stays.
    mockDay.mockReturnValue({ reels: [reel("aoi", true)], isPending: true });
    await screen.rerender(<DayRow />);
    expect(screen.getByText("seen")).toBeTruthy();
  });

  it("lets an SOS be seen at once, and does not come in over it", async () => {
    mockSos.mockReturnValue(true);
    mockDay.mockReturnValue({ reels: [], isPending: true });
    await render(<DayRow />);
    expect(screen.getByText("seen")).toBeTruthy();
    mockDay.mockReturnValue({ reels: [reel("aoi", true)], isPending: false });
    await screen.rerender(<DayRow />);
    expect(screen.queryByTestId("map-day-row")).toBeNull();
    mockSos.mockReturnValue(false);
    await screen.rerender(<DayRow />);
    expect(screen.getByTestId("map-day-row")).toBeTruthy();
  });

  it("lets it be seen at once that friends still see where this device was", async () => {
    useSharing.setState({ stopOwed: true });
    mockDay.mockReturnValue({ reels: [], isPending: true });
    await render(<DayRow />);
    expect(screen.getByText("seen")).toBeTruthy();
    await act(async () => useSharing.setState({ stopOwed: false }));
    expect(screen.getByText("held")).toBeTruthy();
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
