import type { AccountLifecycle } from "#/seams/lifecycle";
import { leavePush, settleOwed } from "./push";

/**
 * No push of an account reaches the phone once it is in someone else's hands. One that is signed
 * out needs no more than that: its registrations end with its session.
 */
export default {
  beforeLeave: ({ sessionId }) => leavePush(sessionId),
  whileNobodyIn: () => settleOwed(null),
} satisfies AccountLifecycle;
