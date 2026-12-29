import type { AccountLifecycle } from "#/seams/lifecycle";
import { useVoice, voice } from "./session";

/**
 * The room or call an account is in ends with it: the microphone and the sound stop, and the
 * server hears that it left, with its own API. Why it was put outside is not told to the next
 * account, nor is it offered the way back to a room of the one before.
 */
export default {
  beforeLeave: () => voice.leave({ wayBack: false }),
  forget: () => useVoice.setState({ active: null, exit: null }),
} satisfies AccountLifecycle;
