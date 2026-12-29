import type { common } from "@tokuly/api";

/** Who can be heard right now, by user ID. */
export interface Voices {
  /** Talking at this moment. */
  speaking: ReadonlySet<string>;
  /** Connected with an open microphone. */
  open: ReadonlySet<string>;
  /** Connected with audio (on stage, in a hangout's voice room, in a call). */
  connected: ReadonlySet<string>;
}

export const SILENCE: Voices = { speaking: new Set(), open: new Set(), connected: new Set() };

/** A face stays lit this long after its voice went quiet, so it does not flicker between words. */
export const SPEAKING_LINGER_MS = 1200;

/** A participant of the connection, as far as the voices go (LiveKit's fields). */
export interface VoiceParticipant {
  identity: string;
  isSpeaking: boolean;
  isMicrophoneEnabled: boolean;
}

/**
 * The voices of a connection's participants at `now`; `lastSpoke` holds when each was last heard
 * talking (ms), so a voice lingers for `SPEAKING_LINGER_MS`.
 */
export function voicesOf(
  participants: Iterable<VoiceParticipant>,
  lastSpoke: ReadonlyMap<string, number>,
  now: number,
): Voices {
  const speaking = new Set<string>();
  const open = new Set<string>();
  const connected = new Set<string>();
  for (const participant of participants) {
    connected.add(participant.identity);
    if (participant.isMicrophoneEnabled) open.add(participant.identity);
    const heard =
      participant.isSpeaking ||
      now - (lastSpoke.get(participant.identity) ?? 0) < SPEAKING_LINGER_MS;
    if (heard && participant.isMicrophoneEnabled) speaking.add(participant.identity);
  }
  return { speaking, open, connected };
}

/** Somebody's microphone, where the connection tells: outside the room, and of who only listens, nothing is known. */
export const micOf = (
  { connected, open }: Pick<Voices, "connected" | "open">,
  id: string,
): "on" | "off" | undefined => (open.has(id) ? "on" : connected.has(id) ? "off" : undefined);

/** What is shown of somebody who talks, whatever the room. */
export function talkerOf(
  user: common.UserSummary | undefined,
  voices: Voices,
  myId: string | undefined,
): { user: common.UserSummary | undefined; you: boolean; speaking: boolean; mic?: "on" | "off" } {
  const id = user?.id ?? "";
  return { user, you: id === myId, speaking: voices.speaking.has(id), mic: micOf(voices, id) };
}
