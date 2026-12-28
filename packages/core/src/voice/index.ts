/**
 * Talking by voice: one session per client, whichever room it happens in. A room is entered
 * through its door (`VoiceDoor`), which each kind of room makes for itself; the client says how
 * its device connects and plays (`VoiceMedia`).
 */
export {
  type Admission,
  type Exit,
  type ExitReason,
  type LeaveQuestion,
  type LiveRoom,
  type Voice,
  type VoiceCredentials,
  type VoiceDoor,
  type VoiceGuest,
  type VoiceMedia,
  type VoiceRoom,
  type VoiceSession,
  type VoiceState,
  voiceSession,
} from "./session";
export { SILENCE, SPEAKING_LINGER_MS, type Voices, voicesOf } from "./voices";
