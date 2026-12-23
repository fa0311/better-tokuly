import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { answerConfirm, pendingConfirms } from "#/components/confirm";
import { takeHeadset } from "#/lib/livekit";
import { headsetConnected } from "#/platform/bluetooth";
import { permissionState, requestPermission } from "#/platform/permissions";
import "#/lib/i18n";
import { HeadsetButton } from "../headset-button";

jest.mock("#/lib/livekit", () => ({ takeHeadset: jest.fn(async () => {}) }));
jest.mock("#/lib/app-state", () => ({ useAppActive: () => true, useOnAppActive: () => {} }));
jest.mock("#/platform/bluetooth", () => ({ headsetConnected: jest.fn(async () => true) }));
jest.mock("#/platform/permissions", () => ({
  permissionState: jest.fn(async () => "ask"),
  requestPermission: jest.fn(async () => "granted"),
  openPermissionSettings: jest.fn(),
}));

const show = () => render(<HeadsetButton color="#000000" className="size-12" />);

describe("the Bluetooth headset in a call or a room", () => {
  beforeEach(() => jest.clearAllMocks());

  it("asks from its button, then moves the sound", async () => {
    await show();
    const button = await screen.findByTestId("use-headset");
    // Nothing is asked by itself.
    expect(pendingConfirms()).toEqual([]);
    await act(() => fireEvent.press(button));
    expect(pendingConfirms()).toHaveLength(1);
    await act(() => answerConfirm(true));
    await waitFor(() => expect(takeHeadset).toHaveBeenCalled());
    expect(requestPermission).toHaveBeenCalledWith("bluetooth");
  });

  it("is not there without a headset, or where the sound goes to it anyway", async () => {
    jest.mocked(headsetConnected).mockResolvedValueOnce(false);
    const first = await show();
    await waitFor(() => expect(headsetConnected).toHaveBeenCalledTimes(1));
    expect(screen.queryByTestId("use-headset")).toBeNull();
    await act(() => first.unmount());
    jest.mocked(permissionState).mockResolvedValueOnce("granted");
    await show();
    await waitFor(() => expect(permissionState).toHaveBeenCalledTimes(2));
    expect(headsetConnected).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("use-headset")).toBeNull();
  });
});
