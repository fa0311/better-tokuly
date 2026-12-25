import { isTooYoung, tooYoungUntil, watchTooYoung } from "@tokuly/core/session";
import { type ReactNode, useEffect } from "react";
import { onDemand } from "#/components/on-demand";
import { api } from "#/lib/api";
import { useMe } from "#/stores/session";

// The screen (with the account's deletion) loads only for an account it is shown to.
const TooYoungScreen = onDemand(
  () => import("./too-young-screen").then((module) => module.TooYoungScreen),
  "notice",
  "nothing",
);

/**
 * An account under the minimum age by the birthdate it gave sees only why it cannot use
 * Tokuly, and the way to delete itself, in place of the app (`children`).
 * The server lets such a session do nothing else. On that birthday the page
 * asks again by itself, and also when it is shown again after it.
 */
export function TooYoungGate({ children }: { children: ReactNode }) {
  const me = useMe();
  const until = tooYoungUntil(me);
  useEffect(
    () =>
      watchTooYoung(
        until,
        () => api().session.refresh(),
        (wake) => {
          const shown = () => document.visibilityState === "visible" && wake();
          document.addEventListener("visibilitychange", shown);
          window.addEventListener("online", shown);
          return () => {
            document.removeEventListener("visibilitychange", shown);
            window.removeEventListener("online", shown);
          };
        },
      ),
    [until],
  );
  if (!me || !isTooYoung(me)) return children;
  return <TooYoungScreen me={me} />;
}
