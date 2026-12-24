import { AudioSession } from "@livekit/react-native";
import RNCallKeep from "react-native-callkeep";
import type { AudioOutputs, AudioRoute } from "./audio-route";
import { inUseOf, ROUTES } from "./audio-route-kinds";

/**
 * LiveKit's audio session lists the outputs and switches between them, but tells JavaScript neither
 * which one is in use nor when one comes or goes. Android itself says the first, through CallKeep.
 */
export async function audioOutputs(): Promise<AudioOutputs> {
  const [offered, system] = await Promise.all([
    AudioSession.getAudioOutputs(),
    RNCallKeep.getAudioRoutes(),
  ]);
  const routes = ROUTES.filter((route) => offered.includes(route));
  const inUse = inUseOf(system);
  return { routes, inUse: inUse && routes.includes(inUse) ? inUse : null };
}

export async function chooseAudioRoute(route: AudioRoute): Promise<void> {
  await AudioSession.selectAudioOutput(route);
}

/** How often the outputs are read: a headset plugged in shows on the call screen within this. */
const LOOK_MS = 1000;

export function watchAudioOutputs(look: () => void): () => void {
  const timer = setInterval(look, LOOK_MS);
  return () => clearInterval(timer);
}
