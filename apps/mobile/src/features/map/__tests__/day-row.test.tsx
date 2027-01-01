import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import { Text } from "react-native";
import { useDayRowOver } from "../day-row";
import { useSharing } from "../sharing";

const mockFocused = jest.fn(() => true);
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useIsFocused: () => mockFocused(),
}));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => ({ user: { id: "id-me" } }),
}));
const mockDay = jest.fn();
jest.mock("#/features/stories/day", () => ({
  ...jest.requireActual("#/features/stories/day"),
  useDayRow: () => mockDay(),
}));
const mockSos = jest.fn(() => false);
jest.mock("../data", () => ({
  ...jest.requireActual("../data"),
  useActiveSos: () => ({ data: { friends: mockSos() ? [{}] : [] } }),
}));

/** The top of the map: the row, and what is said of what stands under it. */
let filled = true;
const isFilled = () => filled;
function DayRow() {
  const { row, held, arrived, show, ends } = useDayRowOver(isFilled);
  return (
    <>
      {row}
      <Text>{held ? "held" : "seen"}</Text>
      {ends && <Text>{`covers ${ends.right} from ${ends.top} to ${ends.bottom}`}</Text>}
      {arrived > 0 && <Text onPress={show}>{`${arrived} wait`}</Text>}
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
      params: { userId: "id-mio", row: "id-aoi,id-mio" },
    });
  });

  it("tells how far it covers the map, so that nothing of the layer goes under it", async () => {
    mockDay.mockReturnValue({ reels: [reel("aoi", true)], isPending: false });
    await render(<DayRow />);
    await fireEvent(screen.getByTestId("map-day-row"), "layout", {
      nativeEvent: { layout: { x: 0, y: 60, width: 56, height: 80 } },
    });
    expect(screen.getByText("covers 56 from 60 to 140")).toBeTruthy();
  });

  it("has who comes in at its end while it is looked at, and in their place once it was covered", async () => {
    const row = () =>
      screen.getAllByTestId(/^map-day-reel-/).map((face) => face.props.testID.split("-").pop());
    mockDay.mockReturnValue({ reels: [reel("aoi", true), reel("mio", true)], isPending: false });
    await render(<DayRow />);
    const day = [reel("me", false), reel("ren", true), reel("mio", true), reel("aoi", false)];
    mockDay.mockReturnValue({ reels: day, isPending: false });
    await screen.rerender(<DayRow />);
    expect(row()).toEqual(["me", "aoi", "mio", "ren"]);
    // It plays on through them as they stand.
    await fireEvent.press(screen.getByTestId("map-day-reel-mio"));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/stories/of/[userId]",
      params: { userId: "id-mio", row: "id-me,id-aoi,id-mio,id-ren" },
    });
    mockFocused.mockReturnValue(false);
    await screen.rerender(<DayRow />);
    mockFocused.mockReturnValue(true);
    await screen.rerender(<DayRow />);
    expect(row()).toEqual(["me", "ren", "mio", "aoi"]);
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
    // What came to be read meanwhile is not pushed down either.
    expect(screen.queryByTestId("map-day-row")).toBeNull();
    await fireEvent.press(screen.getByText("2 wait"));
    expect(screen.getByTestId("map-day-row")).toBeTruthy();
    expect(screen.queryByText("2 wait")).toBeNull();
  });

  it("lets a post that arrives later wait, and comes at once where that moves nothing", async () => {
    const posted = async (reels: object[], before = () => {}) => {
      await screen.unmount();
      mockDay.mockReturnValue({ reels: [], isPending: false });
      await render(<DayRow />);
      before();
      mockDay.mockReturnValue({ reels, isPending: false });
      await screen.rerender(<DayRow />);
    };
    mockDay.mockReturnValue({ reels: [], isPending: false });
    await render(<DayRow />);
    await posted([reel("aoi", true)]);
    expect(screen.queryByTestId("map-day-row")).toBeNull();
    expect(screen.getByText("2 wait")).toBeTruthy();
    // Another page comes over the map: nobody sees it move.
    mockFocused.mockReturnValue(false);
    await screen.rerender(<DayRow />);
    expect(screen.getByTestId("map-day-row")).toBeTruthy();
    mockFocused.mockReturnValue(true);

    // Nothing stands under it.
    await posted([reel("aoi", true)], () => {
      filled = false;
    });
    expect(screen.getByTestId("map-day-row")).toBeTruthy();
    filled = true;

    await posted([reel("me", false)]);
    expect(screen.getByTestId("map-day-row")).toBeTruthy();
  });

  it("lets it be seen at once that friends still see where this device was", async () => {
    useSharing.setState({ stopOwed: true });
    mockDay.mockReturnValue({ reels: [], isPending: true });
    await render(<DayRow />);
    expect(screen.getByText("seen")).toBeTruthy();
    await act(async () => useSharing.setState({ stopOwed: false }));
    // It was seen: it is not taken away again while the stories are still read.
    expect(screen.getByText("seen")).toBeTruthy();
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
