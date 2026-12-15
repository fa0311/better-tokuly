import { answerConfirm, pendingConfirms } from "#/components/confirm";
import { requestPermission } from "#/platform/permissions";
import "#/lib/i18n";
import { openRoom } from "../livekit";

jest.mock("livekit-client", () => ({ Room: class {} }));
jest.mock("#/platform/permissions", () => ({
  ...jest.requireActual("#/platform/permissions"),
  permissionState: async () => "ask",
  requestPermission: jest.fn(async () => "denied"),
}));

describe("the first room asks for Bluetooth headsets", () => {
  it("explains once what it is for and what plays without it, and a no keeps the speaker", async () => {
    const opening = openRoom({ name: "space", letGo: jest.fn() });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(pendingConfirms()).toEqual([
      expect.objectContaining({
        title: "Bluetoothのイヤホンをつなげてもいい？",
        // The reason, then once what works without it.
        description:
          "ルームやたまり場の音をワイヤレスイヤホンで聞けるようになるよ！\n許可しなくても: スマホのスピーカーで聞けるから大丈夫！",
      }),
    ]);
    answerConfirm(false);
    await opening;
    expect(requestPermission).not.toHaveBeenCalled();
    // Asked at most once while the app runs.
    await openRoom({ name: "call", letGo: jest.fn() });
    expect(pendingConfirms()).toEqual([]);
  });
});
