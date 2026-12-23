import type { chat } from "@tokuly/api";
import { useLiveCall } from "../live";
import { useCallSession } from "./session";

/** The call this browser is in, with who else is; `undefined` in none. */
export function useCurrentCall(): chat.Call | undefined {
  return useLiveCall(useCallSession((state) => state.active?.callId));
}
