import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { useEffect, useRef } from "react";
import { currentAccount } from "#/features/session/account";
import { say } from "#/lib/say";

/**
 * Says that the words were kept as a draft once their form is left with them, as the web does when its
 * dialog closes. Not when the form goes because its account does: the next one is not told of them.
 * `kept` is asked as it goes.
 */
export function useSaysKept(kept: () => boolean): void {
  const now = useRef(kept);
  now.current = kept;
  useEffect(() => {
    const account = currentAccount()?.sessionId;
    return () => {
      if (now.current() && currentAccount()?.sessionId === account)
        say(NOTES_ANSWERS, "compose.draftSaved");
    };
  }, []);
}
