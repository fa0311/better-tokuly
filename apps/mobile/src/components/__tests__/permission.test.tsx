import { act, fireEvent, render, screen } from "@testing-library/react-native";
import i18n from "#/lib/i18n";
import { openPermissionSettings, requestPermission } from "#/platform/permissions";
import { PermissionNote } from "../permission";

jest.mock("#/platform/permissions", () => ({
  permissionState: jest.fn(),
  requestPermission: jest.fn(),
  openPermissionSettings: jest.fn(),
}));

describe("the permission's explanation in a screen", () => {
  it("asks nobody who may have allowed it already", async () => {
    await render(<PermissionNote kind="camera" state="checking" onAllowed={jest.fn()} />);
    const title = i18n.t("permissions:kinds.camera.title");
    expect(screen.getByText(title, { includeHiddenElements: true })).not.toBeVisible();
    await screen.rerender(<PermissionNote kind="camera" state="ask" onAllowed={jest.fn()} />);
    expect(screen.getByText(title)).toBeVisible();
  });

  it("opens the system's prompt from its button and tells the screen when it was allowed", async () => {
    jest.mocked(requestPermission).mockResolvedValue("granted");
    const onAllowed = jest.fn();
    await render(<PermissionNote kind="camera" state="ask" onAllowed={onAllowed} />);
    await act(() => fireEvent.press(screen.getByTestId("permission-allow")));
    expect(requestPermission).toHaveBeenCalledWith("camera");
    expect(onAllowed).toHaveBeenCalled();
  });

  it("shows a refusal at once, with the way to the settings, not the same button again", async () => {
    // Android answers without the app leaving the foreground: nothing else re-reads the state.
    jest.mocked(requestPermission).mockResolvedValue("denied");
    const onAllowed = jest.fn();
    await render(<PermissionNote kind="camera" state="ask" onAllowed={onAllowed} />);
    await act(() => fireEvent.press(screen.getByTestId("permission-allow")));
    expect(onAllowed).not.toHaveBeenCalled();
    expect(screen.queryByTestId("permission-allow")).toBeNull();
    const name = i18n.t("permissions:kinds.camera.name");
    expect(screen.getByText(i18n.t("permissions:denied.title", { name }))).toBeOnTheScreen();
    await act(() => fireEvent.press(screen.getByTestId("permission-settings")));
    expect(openPermissionSettings).toHaveBeenCalled();
  });
});
