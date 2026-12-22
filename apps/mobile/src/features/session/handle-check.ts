import { useEffect, useState } from "react";
import { authClient } from "#/lib/api";

export type HandleState =
  | { status: "idle" | "checking" | "available" }
  | { status: "unavailable" /** As the server asked words it. */; reason: string };

/** Asks the server about one handle: a person's by default. */
type Ask = (handle: string) => Promise<{ available: boolean; reason: string }>;
const askAccount: Ask = (handle) => authClient().checkHandle({ handle });

/**
 * Whether a handle is free, asked a moment after typing stops: `idle` for the one already held
 * (`current`) and for what is too short to be one. `ask` has to stay the same between renders.
 */
export function useHandleCheck(handle: string, current = "", ask: Ask = askAccount): HandleState {
  const [state, setState] = useState<HandleState>({ status: "idle" });
  useEffect(() => {
    if (handle === current || handle.length < 3) {
      setState({ status: "idle" });
      return;
    }
    setState({ status: "checking" });
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const { available, reason } = await ask(handle);
        if (cancelled) return;
        setState(available ? { status: "available" } : { status: "unavailable", reason });
      } catch {
        // Not knowing is not a reason to block: saving checks again.
        if (!cancelled) setState({ status: "idle" });
      }
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [handle, current, ask]);
  return state;
}
