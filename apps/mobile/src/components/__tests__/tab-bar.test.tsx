import { fireEvent, render, screen } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useCreate } from "#/features/create/store";
import { openTab } from "#/features/navigation/tabs-under";
import { TabBar } from "../tab-bar";
import { toast } from "../toast";

jest.mock("#/features/session/store", () => ({ useMe: () => undefined }));
jest.mock("#/seams/badges", () => ({ useBadges: () => ({ chat: 120, hub: 0 }) }));
jest.mock("#/features/navigation/tabs-under", () => ({
  openTab: jest.fn(),
  useMarkedTab: () => "map",
}));

const show = () =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <TabBar />
    </SafeAreaProvider>,
  );

beforeEach(() => jest.clearAllMocks());

describe("the tab bar", () => {
  it("names the primary items, marks the open one and shows what waits", async () => {
    await show();
    expect(screen.getAllByRole("tab").map((tab) => tab.props.accessibilityLabel)).toEqual([
      "マップ",
      "チャット",
      "ノート",
      "みる",
      "じぶん",
    ]);
    expect(screen.getByRole("tab", { selected: true }).props.testID).toBe("tab-map");
    expect(screen.getByText("99+")).toBeTruthy();
    expect(screen.queryByText("0")).toBeNull();
  });

  it("opens a tab on a press", async () => {
    await show();
    await fireEvent.press(screen.getByTestId("tab-chats"));
    expect(openTab).toHaveBeenCalledWith("chats");
  });

  // #358: right after sign-in a press could last past the long-press delay (the phone busy
  // between finger down and up), and the tab stayed where it was.
  it("opens a tab on a press that lasted, too", async () => {
    await show();
    await fireEvent(screen.getByTestId("tab-chats"), "longPress");
    expect(openTab).toHaveBeenCalledWith("chats");
  });

  it("has the create button beside it, which opens the sheet with what the tab is about", async () => {
    await show();
    useCreate.setState({ read: () => ({ here: { lat: 35.66, lng: 139.7 } }) });
    const dismiss = jest.spyOn(toast, "dismiss");
    await fireEvent.press(screen.getByTestId("create"));
    expect(dismiss).toHaveBeenCalledWith(); // a toast would lie on the sheet's first choice
    expect(useCreate.getState()).toMatchObject({
      open: true,
      subject: { here: { lat: 35.66, lng: 139.7 } },
    });
  });
});
