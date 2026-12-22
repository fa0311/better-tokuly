import { usePreventRemove } from "expo-router";
import { useState } from "react";

/**
 * Holds a screen with unsaved work when it is about to be left (the back button, the gesture, a
 * link) and asks first: `ask` shows the question and calls `leave` on a yes, which goes on with
 * what was held back. Dispatching the held action again by hand would only be held back again.
 */
export function useLeaveGuard(unsaved: boolean, ask: (leave: () => void) => void): void {
  const [leaving, setLeaving] = useState(false);
  usePreventRemove(unsaved && !leaving, ({ repeat }) =>
    ask(() => {
      setLeaving(true);
      repeat();
    }),
  );
}
