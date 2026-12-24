/** Where a call's sound comes out. */
export type AudioRoute = "speaker" | "earpiece" | "headset" | "bluetooth";

export interface AudioOutputs {
  /** What can be chosen now, always in the same order; empty while the audio session starts. */
  routes: AudioRoute[];
  /** What the system says it plays on; null for something the app has no name for (a car). */
  inUse: AudioRoute | null;
}

/** The outputs of the running audio session. Unsupported platforms have none. */
export async function audioOutputs(): Promise<AudioOutputs> {
  return { routes: [], inUse: null };
}

export async function chooseAudioRoute(_route: AudioRoute): Promise<void> {}

/** Calls `look` when the outputs may have changed. */
export function watchAudioOutputs(_look: () => void): () => void {
  return () => {};
}
