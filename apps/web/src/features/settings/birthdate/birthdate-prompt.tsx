import { asksForBirthdateNow } from "@tokuly/core/session";
import { type ReactNode, useEffect, useState } from "react";
import { onDemand } from "#/components/on-demand";
import { useMe } from "#/stores/session";

// The question's screen (a form, the sign-in pages' layout) loads only for an account that is
// asked: every other signed-in page carries just the check.
const BirthdateScreen = onDemand(
  () => import("./birthdate-screen").then((module) => module.BirthdateScreen),
  "notice",
  "nothing",
);

/**
 * Asks an account made before sign-up asked for a birthdate for it, before
 * the app; everything else shows `children`. 「あとで」 holds while the account
 * stays signed in (`asksForBirthdateNow`): it is forgotten at sign-out, so
 * the next sign-in asks again.
 */
export function BirthdateGate({ children }: { children: ReactNode }) {
  const me = useMe();
  const userId = me?.user?.id ?? null;
  const [later, setLater] = useState<string | null>(null);
  useEffect(() => {
    if (!userId) setLater(null);
  }, [userId]);
  if (!asksForBirthdateNow(me, later)) return children;
  return <BirthdateScreen onLater={() => setLater(userId)} />;
}
