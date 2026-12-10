import { act, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import { ScanFriendScreen } from "../scan-screen";

jest.mock("expo-router", () => ({ router: { replace: jest.fn() } }));
jest.mock("#/lib/config", () => ({
  ...jest.requireActual<typeof import("#/lib/config")>("#/lib/config"),
  SERVER_URL: "https://tokuly.example",
}));

/** The camera's reader: the test is what it reads. */
let read: (value: string) => void = () => {};
jest.mock("#/platform/code-scanner", () => ({
  useQrCodeOutput: (onCode: (value: string) => void) => {
    read = onCode;
    return {};
  },
}));

const scan = (value: string) => act(async () => read(value));

beforeEach(() => jest.mocked(router.replace).mockClear());

describe("scanning a friend's QR code", () => {
  it("opens the invite of a Tokuly code, once", async () => {
    await render(<ScanFriendScreen />);
    expect(await screen.findByTestId("scan-friend-screen")).toBeOnTheScreen();
    await scan("https://tokuly.example/invite/abc123");
    await scan("https://tokuly.example/invite/abc123");
    expect(router.replace).toHaveBeenCalledTimes(1);
    expect(router.replace).toHaveBeenCalledWith("/invite/abc123");
  });

  it("opens the profile of a profile code", async () => {
    await render(<ScanFriendScreen />);
    await screen.findByTestId("scan-friend-screen");
    await scan("https://tokuly.example/u/aoi");
    expect(router.replace).toHaveBeenCalledWith("/u/aoi");
  });

  it("refuses another site's address with a sentence and opens nothing", async () => {
    await render(<ScanFriendScreen />);
    await screen.findByTestId("scan-friend-screen");
    await scan("https://evil.example/invite/abc123");
    expect(screen.getByText("これはTokulyのQRコードじゃないみたい！")).toBeOnTheScreen();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it("refuses a code that is no address", async () => {
    await render(<ScanFriendScreen />);
    await screen.findByTestId("scan-friend-screen");
    await scan("WIFI:S:cafe;T:WPA;P:secret;;");
    expect(screen.getByTestId("scan-refused")).toBeOnTheScreen();
    expect(router.replace).not.toHaveBeenCalled();
  });
});
