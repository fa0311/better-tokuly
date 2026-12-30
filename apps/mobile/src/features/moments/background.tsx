import { useQueryClient } from "@tanstack/react-query";
import { applyMomentsEvent, momentKeys, vlogKeys } from "@tokuly/core/moments";
import { MOMENTS_ANSWERS } from "@tokuly/core/moments/answers";
import { SAID_BY, saysItself } from "@tokuly/core/notifications/said-here";
import { rereadOnWelcome } from "@tokuly/core/query";
import { router, usePathname } from "expo-router";
import { useEffect, useRef } from "react";
import { dropDraftsOf } from "#/features/session/drafts";
import { useMe } from "#/features/session/store";
import { realtime } from "#/lib/realtime";
import { say } from "#/lib/say";

/** Keeps the Moments cache current while the signed-in account is connected, and says when it is time for one. */
export function useMomentsSync(): void {
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id ?? "";
  const page = useRef("");
  page.current = usePathname();

  useEffect(() => saysItself(SAID_BY.moments), []);

  useEffect(() => {
    if (!myId) return;
    const client = realtime();
    // Whatever happened before the connection was up, or while it was down, was not announced.
    const offWelcome = rereadOnWelcome(queryClient, client, [momentKeys.all, vlogKeys.all]);
    const off = client.onFrame((frame) => {
      if (frame.topic) return;
      if (frame.body.case === "moments") {
        const { event } = frame.body.value;
        applyMomentsEvent(queryClient, event);
        if (event.case === "deleted") dropDraftsOf("moment", event.value.momentId);
        if (event.case === "prompt" && page.current !== "/moments")
          say(
            MOMENTS_ANSWERS,
            "today.openTitle",
            {},
            { id: "moments-prompt", step: () => router.push("/moments") },
          );
      }
    });
    client.start();
    return () => {
      off();
      offWelcome();
    };
  }, [queryClient, myId]);
}

export default function MomentsBackground() {
  useMomentsSync();
  return null;
}
