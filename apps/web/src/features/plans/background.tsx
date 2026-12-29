import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { SAID_BY, saysItself } from "@tokuly/core/notifications/said-here";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { planKeys } from "@tokuly/core/plans/keys";
import { rereadOnWelcome } from "@tokuly/core/query";
import { useEffect } from "react";
import { useNameOf } from "#/components/identity";
import { onFramesLoading, realtime } from "#/lib/realtime";
import { say } from "#/lib/say";

/**
 * Runs while someone is signed in: keeps loaded plans, polls, counters and
 * free statuses current from the realtime connection, and says so at once
 * when a friend answers "あそぼ！" to the person's own status.
 */
export default function PlansBackground() {
  const nameOf = useNameOf();
  const queryClient = useQueryClient();
  const router = useRouter();

  useEffect(() => saysItself(SAID_BY.plans), []);

  useEffect(() => {
    const client = realtime();
    // Whatever changed before the connection was up, or while it was down, was not announced.
    const offWelcome = rereadOnWelcome(queryClient, client, [planKeys.all]);
    const offEvents = onFramesLoading("plans", () =>
      import("./frames").then(({ applyPlansEvent }) => ({ event }) => {
        applyPlansEvent(queryClient, event);
        if (event.case !== "freeAnswer") return;
        const { user, message } = event.value;
        say(
          PLANS_ANSWERS,
          "free.answerToast",
          { name: nameOf({ user }) },
          {
            detail: message ? { message } : false,
            step: () => void router.navigate({ to: "/plans/free" }),
          },
        );
      }),
    );
    client.start();
    return () => {
      offWelcome();
      offEvents();
    };
  }, [queryClient, router]);

  return null;
}
