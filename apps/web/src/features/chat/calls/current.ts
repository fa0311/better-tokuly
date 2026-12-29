import type { chat } from "@tokuly/api";
import { useLiveCall } from "../live";
import { useActiveCallId } from "./session";

/** The call this browser is in, with who else is; `undefined` in none. */
export function useCurrentCall(): chat.Call | undefined {
  return useLiveCall(useActiveCallId());
}
