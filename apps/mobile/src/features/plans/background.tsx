import { useQueryClient } from "@tanstack/react-query";
import { SAID_BY, saysItself } from "@tokuly/core/notifications/said-here";
import { applyPlansEvent, planKeys } from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { rereadOnWelcome } from "@tokuly/core/query";
import { useEffect } from "react";
import { nameAsGiven } from "#/components/identity";
import { openHref } from "#/features/navigation/tabs-under";
import { realtime } from "#/lib/realtime";
import { say } from "#/lib/say";

/**
 * Runs while someone is signed in: keeps loaded plans current from the
 * realtime connection (invitations, changes, answers, a plan called off),
 * and tells who answered the viewer's ひま.
 */
export default function PlansBackground() {
  const queryClient = useQueryClient();

  useEffect(() => saysItself(SAID_BY.plans), []);

  useEffect(() => {
    const client = realtime();
    const off = client.onFrame((frame) => {
      if (frame.body.case !== "plans") return;
      const { event } = frame.body.value;
      applyPlansEvent(queryClient, event);
      if (event.case !== "freeAnswer") return;
      const { user, message } = event.value;
      say(
        PLANS_ANSWERS,
        "free.answerToast",
        { name: nameAsGiven({ user }) },
        { detail: message ? { message } : false, step: () => openHref("/plans/free") },
      );
    });
    // What changed before the connection was up, or while it was down, was not announced.
    const offWelcome = rereadOnWelcome(queryClient, client, [planKeys.all]);
    client.start();
    return () => {
      off();
      offWelcome();
    };
  }, [queryClient]);

  return null;
}
