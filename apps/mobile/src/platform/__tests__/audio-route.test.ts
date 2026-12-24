import { AudioSession } from "@livekit/react-native";
import RNCallKeep from "react-native-callkeep";
import * as android from "../audio-route.android";
import * as ios from "../audio-route.ios";

const system = (...routes: [type: string, selected?: boolean][]) =>
  jest
    .mocked(RNCallKeep.getAudioRoutes)
    .mockResolvedValue(routes.map(([type, selected]) => ({ name: `my ${type}`, type, selected })));

describe("the outputs on Android", () => {
  it("lists LiveKit's, in one order, with the one Android plays on", async () => {
    jest
      .mocked(AudioSession.getAudioOutputs)
      .mockResolvedValue(["bluetooth", "earpiece", "speaker"]);
    system(["Phone", true], ["Speaker"], ["Bluetooth"]);
    expect(await android.audioOutputs()).toEqual({
      routes: ["speaker", "earpiece", "bluetooth"],
      inUse: "earpiece",
    });
  });

  it("knows headphones on USB, which the system's list leaves out", async () => {
    jest.mocked(AudioSession.getAudioOutputs).mockResolvedValue(["headset", "speaker"]);
    system(["Phone"], ["Speaker"]);
    expect((await android.audioOutputs()).inUse).toBe("headset");
  });
});

describe("the outputs on iOS", () => {
  beforeEach(() => jest.clearAllMocks());

  it("offers no earpiece while headphones are in the socket, with or without a microphone", async () => {
    system(["Speaker"], ["Phone"], ["Headset", true]);
    expect(await ios.audioOutputs()).toEqual({ routes: ["speaker", "headset"], inUse: "headset" });
    system(["Speaker"], ["Phone"]);
    expect(await ios.audioOutputs()).toEqual({ routes: ["speaker", "headset"], inUse: "headset" });
  });

  it("has no name for a car", async () => {
    system(["Speaker"], ["Phone"], ["CarAudio", true]);
    expect(await ios.audioOutputs()).toEqual({ routes: ["speaker", "earpiece"], inUse: null });
  });

  it("takes the loudspeaker away before it turns to the earpiece or a headset", async () => {
    system(["Speaker", true], ["Phone"], ["Bluetooth"]);
    await ios.chooseAudioRoute("speaker");
    expect(AudioSession.selectAudioOutput).toHaveBeenLastCalledWith("force_speaker");
    await ios.chooseAudioRoute("bluetooth");
    expect(AudioSession.setAppleAudioConfiguration).not.toHaveBeenCalled();
    expect(AudioSession.selectAudioOutput).toHaveBeenLastCalledWith("default");
    expect(RNCallKeep.setAudioRoute).toHaveBeenLastCalledWith("", "my Bluetooth");
    await ios.chooseAudioRoute("earpiece");
    expect(AudioSession.setAppleAudioConfiguration).toHaveBeenCalledWith(
      expect.objectContaining({
        audioCategoryOptions: expect.not.arrayContaining(["defaultToSpeaker"]),
      }),
    );
    expect(RNCallKeep.setAudioRoute).toHaveBeenLastCalledWith("", "my Phone");
  });
});
