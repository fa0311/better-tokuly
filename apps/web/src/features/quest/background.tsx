import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { SAID_BY, saysItself } from "@tokuly/core/notifications/said-here";
import { rereadOnWelcome } from "@tokuly/core/query";
import { questKeys } from "@tokuly/core/quest/keys";
import { useEffect } from "react";
import i18n from "#/lib/i18n";
import { onFramesLoading, realtime } from "#/lib/realtime";
import { useTranslation } from "#/lib/use-translation";
import { useSessionStore } from "#/stores/session";
import { clearReveals, RevealLayer } from "./celebrate";

type QuestCelebrations = typeof import("./frames").questCelebrations;

/**
 * Runs while someone is signed in: XP, level-ups, badges, finished missions
 * and streak changes arrive as realtime events and are celebrated
 * (`./frames`) — a quiet toast at the low end, a card with confetti in the
 * middle, the whole screen at the top. Nothing here takes input away from
 * the page; several moments queue.
 */
export default function QuestBackground() {
  const queryClient = useQueryClient();
  const router = useRouter();
  // Its words, for what the effect says.
  useTranslation("quest");

  useEffect(() => saysItself(SAID_BY.quest), []);

  useEffect(() => {
    const client = realtime();
    // Pushes sent before the connection was up, or while it was down, are lost: read again.
    const offWelcome = rereadOnWelcome(queryClient, client, [questKeys.all]);
    let celebrations: ReturnType<QuestCelebrations> | null = null;
    const offEvents = onFramesLoading("quest", () =>
      import("./frames").then(({ questCelebrations }) => {
        celebrations = questCelebrations({ queryClient, router, i18n });
        return celebrations.apply;
      }),
    );
    client.start();

    // The cache belongs to one account: forget it when that account leaves.
    let userId = signedInUserId(useSessionStore.getState());
    const offSession = useSessionStore.subscribe((session) => {
      const next = signedInUserId(session);
      if (next === userId) return;
      if (userId) {
        queryClient.removeQueries({ queryKey: questKeys.all });
        clearReveals();
        celebrations?.forget();
      }
      userId = next;
    });

    return () => {
      offWelcome();
      offEvents();
      offSession();
    };
  }, [queryClient, router]);

  return <RevealLayer />;
}

function signedInUserId(session: ReturnType<typeof useSessionStore.getState>): string | undefined {
  return session.state.status === "signedIn" ? session.state.me.user?.id : undefined;
}
