import { asksToVerifyEmail, watchEmailVerification } from "@tokuly/core/session";
import { type ReactNode, useEffect } from "react";
import { onDemand } from "#/components/on-demand";
import { api } from "#/lib/api";
import { useMe } from "#/stores/session";

// The screen loads only for an account it is shown to.
const VerifyEmailScreen = onDemand(
  () => import("./verify-email-screen").then((module) => module.VerifyEmailScreen),
  "notice",
  "nothing",
);

/**
 * On a server that asks for a confirmed address first, an account that has
 * yet to confirm its sees only the way to do that, in place of the app
 * (`children`). The server lets such a session do nothing else. The link may
 * be opened anywhere: the page asks again when it is shown again.
 */
export function VerifyEmailGate({ children }: { children: ReactNode }) {
  const me = useMe();
  const held = asksToVerifyEmail(me);
  useEffect(
    () =>
      watchEmailVerification(
        held,
        () => api().session.refresh(),
        (wake) => {
          const shown = () => document.visibilityState === "visible" && wake();
          document.addEventListener("visibilitychange", shown);
          window.addEventListener("focus", shown);
          window.addEventListener("online", shown);
          return () => {
            document.removeEventListener("visibilitychange", shown);
            window.removeEventListener("focus", shown);
            window.removeEventListener("online", shown);
          };
        },
      ),
    [held],
  );
  if (!me || !held) return children;
  return <VerifyEmailScreen me={me} />;
}
