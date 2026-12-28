import type { QueryClient } from "@tanstack/react-query";
import type { AnyRouter } from "@tanstack/react-router";
import type { quest } from "@tokuly/api";
import { applyQuestEvent, loudness } from "@tokuly/core/quest";
import { QUEST_ANSWERS } from "@tokuly/core/quest/answers";
import { type Moment, questMoments } from "@tokuly/core/quest/live";
import type { i18n as I18n } from "i18next";
import { toast } from "sonner";
import { nameAsGiven } from "#/components/identity";
import { celebrate as rainGlyphs } from "#/features/footprints";
import { errorMessage } from "#/lib/errors";
import { loadNow } from "#/lib/load-module";
import { say } from "#/lib/say";
import { motionFactor, reveal } from "./celebrate";

/**
 * What quest does with its realtime events: they go into the query cache, and what they are worth
 * (`@tokuly/core/quest/live`) is celebrated in proportion to the ドパガキ度. `background.tsx` loads
 * this with the first one; `forget` drops the XP not announced yet when the account leaves.
 */
export function questCelebrations({
  queryClient,
  router,
  i18n,
}: {
  queryClient: QueryClient;
  router: AnyRouter;
  i18n: I18n;
}): { apply: (event: quest.QuestEvent) => void; forget: () => void } {
  const moments = questMoments();

  const leads = (to: Moment["to"]) => {
    if (!to) return undefined;
    if ("page" in to) return () => void router.navigate({ to: to.page });
    return () =>
      void loadNow(() => import("#/features/chat"))
        .then((chat) => chat.openDirectChat(to.chatWith))
        .catch((error: unknown) => toast.error(errorMessage(error)));
  };

  return {
    apply: (event) => {
      applyQuestEvent(queryClient, event);
      const loud = loudness(motionFactor());
      const moment = moments.of(event, {
        path: router.state.location.pathname,
        loud,
        client: "web",
        i18n,
        nameOf: nameAsGiven,
        now: Date.now(),
      });
      if (!moment) return;
      if (moment.rain && loud !== "toast") rainGlyphs(moment.rain);
      if (moment.reveal && reveal(moment.reveal) !== "toast") return;
      const { id, detail } = moment;
      say(QUEST_ANSWERS, moment.say, moment.values, { id, detail, step: leads(moment.to) });
    },
    forget: moments.forget,
  };
}
