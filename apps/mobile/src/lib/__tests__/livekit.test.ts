import { openRoom } from "../livekit";

jest.mock("livekit-client", () => ({ Room: class {} }));
jest.mock("#/platform/permissions", () => ({
  ...jest.requireActual("#/platform/permissions"),
  permissionState: async () => "granted",
}));

describe("openRoom", () => {
  it("has whoever held the voice let go first: one microphone, one audio session", async () => {
    const letGoRoom = jest.fn();
    const letGoCall = jest.fn();
    await openRoom({ name: "space", letGo: letGoRoom });
    // The room reconnecting is still the room.
    await openRoom({ name: "space", letGo: letGoRoom });
    expect(letGoRoom).not.toHaveBeenCalled();
    await openRoom({ name: "call", letGo: letGoCall });
    expect(letGoRoom).toHaveBeenCalledTimes(1);
    await openRoom({ name: "space", letGo: letGoRoom });
    expect(letGoCall).toHaveBeenCalledTimes(1);
  });
});
