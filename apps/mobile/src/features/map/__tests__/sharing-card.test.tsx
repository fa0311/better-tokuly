import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import * as Location from "expo-location";
import * as SecureStore from "expo-secure-store";
import { testQueryClient } from "#/testing/query";
import { choiceKey, useSharing } from "../sharing";
import { SharingCard, STOP_NOTICE_MS } from "../sharing-card";

jest.mock("expo-location", () => ({
  hasServicesEnabledAsync: jest.fn(async () => true),
  getForegroundPermissionsAsync: jest.fn(),
  requestForegroundPermissionsAsync: jest.fn(),
  getBackgroundPermissionsAsync: jest.fn(async () => ({ granted: false, canAskAgain: true })),
  requestBackgroundPermissionsAsync: jest.fn(),
}));

const permission = (granted: boolean) => ({
  granted,
  canAskAgain: !granted,
  status: granted ? "granted" : "undetermined",
  android: { accuracy: granted ? "fine" : "none" },
});

const NOT_ASKED = {
  servicesEnabled: true,
  foreground: "undetermined" as const,
  background: false,
  approximate: false,
};

const renderCard = () =>
  render(
    <QueryClientProvider client={testQueryClient()}>
      <SharingCard />
    </QueryClientProvider>,
  );

beforeEach(() => {
  useSharing.setState({
    userId: "me",
    loaded: true,
    choice: null,
    access: NOT_ASKED,
    stopOwed: false,
    delivery: { acceptedAt: null, at: null, missed: 0 },
  });
});

describe("SharingCard", () => {
  it("asks for consent first, explaining what the OS will ask", async () => {
    await renderCard();
    expect(screen.getByText("いまどこ？をシェアしよう！")).toBeOnTheScreen();
    expect(screen.getByText(/アプリの使用中は許可/)).toBeOnTheScreen();
    expect(Location.requestForegroundPermissionsAsync).not.toHaveBeenCalled();
  });

  it("turns sharing on for this account once the OS allows it, then offers 'always'", async () => {
    jest
      .mocked(Location.requestForegroundPermissionsAsync)
      .mockResolvedValue(permission(true) as never);
    jest
      .mocked(Location.getForegroundPermissionsAsync)
      .mockResolvedValue(permission(true) as never);
    await renderCard();
    await fireEvent.press(screen.getByTestId("sharing-turn-on"));
    await waitFor(() => expect(useSharing.getState().choice).toBe("on"));
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(choiceKey("me"), "on", expect.anything());
    expect(await screen.findByTestId("sharing-always")).toBeOnTheScreen();
  });

  it("keeps the yes when the OS prompt is refused, and shows the way to the settings", async () => {
    jest
      .mocked(Location.requestForegroundPermissionsAsync)
      .mockResolvedValue(permission(false) as never);
    jest
      .mocked(Location.getForegroundPermissionsAsync)
      .mockResolvedValue({ ...permission(false), canAskAgain: false } as never);
    await renderCard();
    await fireEvent.press(screen.getByTestId("sharing-turn-on"));
    await waitFor(() => expect(useSharing.getState().choice).toBe("on"));
    expect(useSharing.getState().access?.foreground).toBe("denied");
    expect(await screen.findByText("設定をひらく")).toBeOnTheScreen();
  });

  it("sends to the settings app when the permission was taken away while sharing", async () => {
    useSharing.setState({ choice: "on", access: { ...NOT_ASKED, foreground: "denied" } });
    await renderCard();
    expect(screen.getByText("位置情報がオフになってるよ")).toBeOnTheScreen();
    expect(screen.getByText("設定をひらく")).toBeOnTheScreen();
  });

  it("says that friends see an older position while the server takes none", async () => {
    useSharing.setState({
      choice: "on",
      access: { ...NOT_ASKED, foreground: "granted" },
      delivery: { acceptedAt: Date.now() - 5 * 60_000, at: null, missed: 2 },
    });
    await renderCard();
    expect(screen.getByText("いまの場所がとどいてないよ")).toBeOnTheScreen();
    expect(screen.getByText(/5分前/)).toBeOnTheScreen();
    expect(screen.queryByText("いまを共有中")).toBeNull();
    // Still on, so it can be stopped from here.
    expect(screen.getByTestId("sharing-stop")).toBeOnTheScreen();
  });

  it("says the stop has not reached the server only once it is still owed after a few seconds", async () => {
    jest.useFakeTimers();
    try {
      useSharing.setState({ choice: "off", stopOwed: true });
      await renderCard();
      // On its way: no alarm for a request that is about to be answered.
      expect(screen.queryByText("共有を止めたことを、まだ伝えられていないよ。")).toBeNull();
      await act(() => jest.advanceTimersByTime(STOP_NOTICE_MS));
      expect(screen.getByText("共有を止めたことを、まだ伝えられていないよ。")).toBeOnTheScreen();
      // Told after all: it goes.
      await act(() => useSharing.setState({ stopOwed: false }));
      expect(screen.queryByText("共有を止めたことを、まだ伝えられていないよ。")).toBeNull();
    } finally {
      jest.useRealTimers();
    }
  });
});
