export interface AudioDevices {
  microphones: MediaDeviceInfo[];
  speakers: MediaDeviceInfo[];
  microphoneId: string;
  speakerId: string;
}

/** Chosen in a room before calls had the choice: the names say so, and what people chose stays. */
const KEYS = { audioinput: "tokuly.spaces.microphone", audiooutput: "tokuly.spaces.speaker" };

/** The microphone or speaker chosen in this browser; undefined: the system's own. */
export function storedDevice(kind: keyof typeof KEYS): string | undefined {
  try {
    return window.localStorage.getItem(KEYS[kind]) || undefined;
  } catch {
    return undefined;
  }
}

export function storeDevice(kind: keyof typeof KEYS, deviceId: string): void {
  try {
    window.localStorage.setItem(KEYS[kind], deviceId);
  } catch {
    // Private windows may refuse: the choice then lasts for this visit.
  }
}
