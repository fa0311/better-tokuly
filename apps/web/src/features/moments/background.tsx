import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { MOMENTS_ANSWERS } from "@tokuly/core/moments/answers";
import { momentKeys, vlogKeys } from "@tokuly/core/moments/keys";
import { SAID_BY, saysItself } from "@tokuly/core/notifications/said-here";
import { rereadOnWelcome } from "@tokuly/core/query";
import { useEffect } from "react";
import { dropDraftsOf } from "#/lib/drop-drafts";
import { onFramesLoading, realtime } from "#/lib/realtime";
import { say } from "#/lib/say";

/**
 * Runs while someone is signed in: keeps today, friends' moments and the
 * map current from the realtime connection, and says 「⚡いまの瞬間を撮ろう！」
 * the moment the prompt arrives, with the camera one tap away.
 */
export default function MomentsBackground() {
  const queryClient = useQueryClient();
  const router = useRouter();

  useEffect(() => saysItself(SAID_BY.moments), []);

  useEffect(() => {
    const client = realtime();
    // Whatever happened before the connection was up, or while it was down, was not announced.
    const offWelcome = rereadOnWelcome(queryClient, client, [momentKeys.all, vlogKeys.all]);
    const offEvents = onFramesLoading("moments", () =>
      import("@tokuly/core/moments").then(({ applyMomentsEvent }) => ({ event }) => {
        applyMomentsEvent(queryClient, event);
        if (event.case === "deleted") dropDraftsOf("moment", event.value.momentId);
        if (event.case !== "prompt" || router.state.location.pathname === "/moments/camera") return;
        say(
          MOMENTS_ANSWERS,
          "today.openTitle",
          {},
          { id: "moments-prompt", step: () => void router.navigate({ to: "/moments/camera" }) },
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
