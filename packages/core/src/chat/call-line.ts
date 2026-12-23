import { chat, toMillis } from "@tokuly/api";

/** What the screen of the call the person is in says under the names. */
export type CallLine =
  | { kind: "reconnecting" | "calling" | "connecting" }
  /** Talking since this moment (ms since the epoch): the time that has passed is shown. */
  | { kind: "talking"; since: number };

/**
 * The line of a call on this device. Whoever started it hears and reads that the other side rings
 * from the start, not that their own device is still opening its connection. Answered is not yet
 * heard: the time runs once somebody else has been in the connection (`met`), and until then it
 * says so on both sides.
 */
export function callLine(
  active: {
    phase: "starting" | "connecting" | "connected" | "reconnecting";
    startedByMe: boolean;
    met: boolean;
  },
  call: chat.Call | undefined,
): CallLine {
  if (active.phase === "reconnecting") return { kind: "reconnecting" };
  const answered = call?.state === chat.CallState.ACTIVE;
  if (active.startedByMe && !answered) return { kind: "calling" };
  if (answered && active.phase === "connected" && active.met && call.answeredAt)
    return { kind: "talking", since: toMillis(call.answeredAt) };
  return { kind: "connecting" };
}
