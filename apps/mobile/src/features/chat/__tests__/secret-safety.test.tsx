import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { chat, common, create } from "@tokuly/api";
import { accountPerson } from "@tokuly/core/chat";
import type { SafetyComparison, TalkDevices } from "@tokuly/secret-talk/state";
import { router } from "expo-router";
import { VisionCamera } from "react-native-vision-camera";
import { said } from "#/testing/overlays";
import { SafetySection } from "../secret/safety";
import { SafetyScanScreen } from "../secret/safety-scan-screen";
import { useSecret } from "../secret/talk";

/** The safety number on the phone's screens; what it is and when it is the same are the engine's tests'. */

const TALK = "talk";
const NUMBER = { digits: "0123456789".repeat(6), code: "this phone's code" };

const mockSafety = jest.fn();
const mockCompare = jest.fn();
let mockActive = true;
jest.mock("../secret/talk", () => {
  const { noSecrets } = jest.requireActual("@tokuly/secret-talk/state");
  const store = jest.requireActual("zustand").create(noSecrets);
  return {
    useSecret: store,
    useTalkDevices: (id: string) =>
      store((state: { devices: Record<string, unknown> }) => state.devices[id]),
    secretTalks: {
      safety: (...args: unknown[]) => mockSafety(...args),
      compare: (...args: unknown[]) => mockCompare(...args),
    },
  };
});
jest.mock("#/features/session/account", () => ({
  ...jest.requireActual("#/features/session/account"),
  currentAccount: () => ({ userId: "me" }),
  isActive: () => mockActive,
}));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => ({ user: { id: "me" } }),
}));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true },
}));

/** The camera's reader: the test is what it reads. */
let mockRead: (value: string) => void = () => {};
jest.mock("#/platform/code-scanner", () => ({
  useQrCodeOutput: (onCode: (value: string) => void) => {
    mockRead = onCode;
    return {};
  },
}));

const conversation = create(chat.ConversationSchema, {
  id: TALK,
  kind: chat.ConversationKind.DIRECT,
  members: ["me", "aoi"].map((id) =>
    accountPerson(create(common.UserSummarySchema, { id, displayName: id })),
  ),
});
const devices = (compared?: TalkDevices["compared"], ...ids: string[]): TalkDevices => ({
  now: ["1", "2", ...ids].map((deviceId) => ({ deviceId, userId: "aoi" })),
  changes: [],
  compared,
});
const put = (value: TalkDevices) => useSecret.setState({ devices: { [TALK]: value } });
const section = () => render(<SafetySection conversation={conversation} myId="me" />);
const camera = VisionCamera as { cameraPermissionStatus: string };

beforeEach(() => {
  jest.clearAllMocks();
  mockActive = true;
  camera.cameraPermissionStatus = "authorized";
  mockSafety.mockResolvedValue(NUMBER);
  put(devices());
});

describe("the number in the sheet of devices", () => {
  it("shows the digits, read one by one to who cannot see them, and never compared", async () => {
    await section();
    const digits = await screen.findByTestId("safety-digits");
    expect(digits.props.accessibilityLabel).toMatch(/^0 1 2 3 4, 5 6 7 8 9, /);
    expect(screen.getAllByText("01234")).toHaveLength(6);
    expect(screen.getByTestId("safety-state")).toHaveTextContent("まだくらべていないよ");
  });

  it("keeps the room of the number while it is worked out", async () => {
    let answer: (value: unknown) => void = () => {};
    mockSafety.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    await section();
    expect(screen.getByTestId("safety-qr")).toBeOnTheScreen();
    expect(screen.getByTestId("safety-scan")).toBeDisabled();
    expect(screen.queryByTestId("safety-digits")).toBeNull();
    await act(async () => answer(NUMBER));
    expect(screen.getByTestId("safety-scan")).toBeEnabled();
  });

  it("says when there is none yet, and when it could not be worked out", async () => {
    mockSafety.mockResolvedValue(undefined);
    const shown = await section();
    expect(await screen.findByTestId("safety-none")).toHaveTextContent(/aoiの端末がつながると/);
    expect(screen.queryByTestId("safety-scan")).toBeNull();
    await shown.unmount();
    mockSafety.mockRejectedValue(new Error("no store"));
    await section();
    expect(await screen.findByTestId("safety-failed")).toBeOnTheScreen();
  });

  it("says when it was compared, and that it was not since a device joined, with the new number", async () => {
    put(devices({ at: Date.UTC(2026, 11, 20, 12), current: true }));
    await section();
    await screen.findByTestId("safety-digits");
    expect(screen.getByTestId("safety-state")).toHaveTextContent(/2026.*20.*おなじだったよ/);
    mockSafety.mockResolvedValue({ digits: "98765".repeat(12), code: "another" });
    await act(async () => put(devices({ at: 1, current: false }, "3")));
    expect(screen.getByTestId("safety-state")).toHaveTextContent(
      "端末が変わってから、まだくらべていないよ",
    );
    expect(screen.getAllByText("98765")).toHaveLength(12);
  });

  it("asks for no camera before the scan is tapped; refused, the digits stay and it says so", async () => {
    const ask = jest.spyOn(VisionCamera, "requestCameraPermission");
    camera.cameraPermissionStatus = "denied";
    await section();
    expect(await screen.findByTestId("safety-camera-denied")).toHaveTextContent(
      "カメラを使えないから、数字を読みあげてくらべてね",
    );
    expect(screen.getByTestId("safety-digits")).toBeOnTheScreen();
    expect(ask).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("safety-scan"));
    expect(router.push).toHaveBeenCalledWith("/chat/talk/safety");
  });

  it("notes digits that were read out and equal, but not once the devices changed meanwhile", async () => {
    mockCompare.mockResolvedValueOnce("same");
    await section();
    await screen.findByTestId("safety-digits");
    await fireEvent.press(screen.getByTestId("safety-same"));
    expect(mockCompare).toHaveBeenCalledWith(TALK, "me", NUMBER.code);
    await waitFor(() => expect(said).toHaveBeenCalledWith("おなじだったね！"));
    mockCompare.mockResolvedValueOnce("different");
    await fireEvent.press(screen.getByTestId("safety-same"));
    await waitFor(() =>
      expect(said).toHaveBeenLastCalledWith("番号が変わったみたい。もう一度くらべてね。"),
    );
  });
});

describe("scanning the other phone", () => {
  const scan = (value: string) => act(async () => mockRead(value));
  const open = async () => {
    await render(<SafetyScanScreen conversationId={TALK} />);
    await screen.findByTestId("safety-scan-screen");
  };

  it("says the same, once, and goes back", async () => {
    mockCompare.mockResolvedValue("same");
    await open();
    await scan("theirs");
    await scan("theirs");
    expect(mockCompare).toHaveBeenCalledTimes(1);
    expect(mockCompare).toHaveBeenCalledWith(TALK, "me", "theirs");
    expect(screen.getByTestId("safety-same")).toBeOnTheScreen();
    expect(screen.getByText("おなじだったよ！")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("safety-done"));
    expect(router.back).toHaveBeenCalled();
  });

  it("says not the same with what that means, and scans the same code again when asked", async () => {
    mockCompare.mockResolvedValue("different");
    await open();
    await scan("theirs");
    expect(screen.getByText("おなじじゃなかったよ")).toBeOnTheScreen();
    expect(screen.getByText(/端末のリストをくらべてみてね/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("safety-again"));
    await screen.findByTestId("safety-scan-screen");
    mockCompare.mockResolvedValue("same");
    await scan("theirs");
    expect(screen.getByTestId("safety-same")).toBeOnTheScreen();
  });

  it.each<[SafetyComparison, string]>([
    ["unknown", "これはシークレットトークの番号じゃないみたい！"],
    ["otherTalk", "ほかのトークの番号だよ。ふたりのシークレットトークをひらいてね！"],
    ["version", "アプリのバージョンがちがうみたい。ふたりともアップデートしてね！"],
  ])("refuses a code that is %s under the frame and goes on reading", async (result, words) => {
    mockCompare.mockResolvedValueOnce(result).mockResolvedValueOnce("same");
    await open();
    await scan("something else");
    expect(screen.getByTestId("scan-refused")).toHaveTextContent(words);
    expect(screen.getByTestId("safety-scan-screen")).toBeOnTheScreen();
    await scan("theirs");
    expect(screen.getByTestId("safety-same")).toBeOnTheScreen();
  });

  it.each([
    ["notReady", async () => "notReady"],
    [
      "failed",
      async () => {
        throw new Error("no store");
      },
    ],
  ])("says so when it cannot be compared (%s)", async (state, answer) => {
    mockCompare.mockImplementation(answer);
    await open();
    await scan("theirs");
    expect(screen.getByTestId(`safety-${state}`)).toBeOnTheScreen();
    expect(screen.getByTestId("safety-again")).toBeOnTheScreen();
  });

  it("says nothing to another account that took over", async () => {
    mockCompare.mockResolvedValue("same");
    await open();
    mockActive = false;
    await scan("theirs");
    expect(screen.queryByTestId("safety-same")).toBeNull();
  });

  it("explains the camera first, and what works without it", async () => {
    camera.cameraPermissionStatus = "denied";
    await render(<SafetyScanScreen conversationId={TALK} />);
    expect(await screen.findByTestId("scan-permission")).toBeOnTheScreen();
    expect(screen.getByText(/数字を読みあげてくらべられるよ/)).toBeOnTheScreen();
  });
});
