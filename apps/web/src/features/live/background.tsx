import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useEffect } from "react";
import { onFramesLoading, realtime } from "#/lib/realtime";

/**
 * Runs for as long as someone is signed in: what the live domain tells one
 * person about their own clips and stream (`./frames`).
 */
export default function LiveBackground() {
  const queryClient = useQueryClient();
  const router = useRouter();

  useEffect(() => {
    const clipPage = {
      isOpen: (clipId: string) => router.state.location.pathname === `/clip/${clipId}`,
      open: (clipId: string) => void router.navigate({ to: "/clip/$clipId", params: { clipId } }),
    };
    const off = onFramesLoading("live", () =>
      import("./frames").then(({ applyOwnLiveEvent }) => ({ event }, frame) => {
        // Topic-scoped events belong to the open stream page, which listens itself.
        if (!frame.topic) applyOwnLiveEvent(queryClient, event, clipPage);
      }),
    );
    realtime().start();
    return off;
  }, [queryClient, router]);

  return null;
}
