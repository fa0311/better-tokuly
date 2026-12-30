import { AudioSession } from "@livekit/react-native";
import { giveBackVoice, openListening, openRoom } from "../livekit";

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

  it("starts on headphones, else on the output asked for, else on the loudspeaker", async () => {
    const asked = () => jest.mocked(AudioSession.configureAudio).mock.lastCall?.[0];
    await openRoom({ name: "call", letGo: () => {} }, "earpiece");
    expect(asked()?.android?.preferredOutputList).toEqual(["bluetooth", "headset", "earpiece"]);
    expect(asked()?.ios?.defaultOutput).toBe("earpiece");
    await openRoom({ name: "space", letGo: () => {} });
    expect(asked()?.android?.preferredOutputList).toEqual(["bluetooth", "headset", "speaker"]);
    expect(asked()?.ios?.defaultOutput).toBe("speaker");
  });

  it("is heard from its first moment, also after a stream that began without sound", async () => {
    const volume = () =>
      jest.mocked(AudioSession.setDefaultRemoteAudioTrackVolume).mock.lastCall?.[0];
    const space = { name: "space", letGo: () => {} };
    await openRoom(space);
    giveBackVoice(space);
    await openListening({ name: "live", letGo: () => {} });
    expect(volume()).toBe(0);
    await openRoom(space);
    expect(volume()).toBe(1);
  });
});
