import { AudioSession } from "@livekit/react-native";
import RNCallKeep from "react-native-callkeep";
import type { AudioOutputs, AudioRoute } from "./audio-route";
import { inUseOf, kindOf, ROUTES } from "./audio-route-kinds";

/**
 * On iOS LiveKit's audio session knows only the loudspeaker and "the default"; the system's list of
 * routes, the one in use and its changes come through CallKeep.
 */
export async function audioOutputs(): Promise<AudioOutputs> {
  const system = await RNCallKeep.getAudioRoutes();
  const inUse = inUseOf(system);
  const there = new Set(system.map((route) => kindOf(route.type)));
  if (inUse) there.add(inUse);
  // With headphones in the socket iOS has no way to the earpiece.
  if (there.has("headset")) there.delete("earpiece");
  return { routes: ROUTES.filter((route) => there.has(route)), inUse };
}

export async function chooseAudioRoute(route: AudioRoute): Promise<void> {
  if (route === "speaker") return AudioSession.selectAudioOutput("force_speaker");
  if (route === "earpiece")
    // A video call's session falls back to the loudspeaker: the earpiece needs one that does not.
    await AudioSession.setAppleAudioConfiguration({
      audioCategory: "playAndRecord",
      audioCategoryOptions: ["allowAirPlay", "allowBluetooth", "allowBluetoothA2DP"],
      audioMode: "voiceChat",
    });
  await AudioSession.selectAudioOutput("default");
  const system = await RNCallKeep.getAudioRoutes();
  const port = system.find(({ type }) => kindOf(type) === route);
  // iOS takes the route by its name; the call's ID is Android's.
  if (port) await RNCallKeep.setAudioRoute("", port.name);
}

export function watchAudioOutputs(look: () => void): () => void {
  const subscription = RNCallKeep.addEventListener("didChangeAudioRoute", look);
  return () => subscription.remove();
}
