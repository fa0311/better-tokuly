import { useQueryClient } from "@tanstack/react-query";
import { SAID_BY, saysItself } from "@tokuly/core/notifications/said-here";
import { rereadOnWelcome } from "@tokuly/core/query";
import { applyQuestEvent, questKeys } from "@tokuly/core/quest";
import { QUEST_ANSWERS } from "@tokuly/core/quest/answers";
import { type Moment, questMoments } from "@tokuly/core/quest/live";
import { usePathname } from "expo-router";
import { useEffect, useRef } from "react";
import { nameAsGiven } from "#/components/identity";
import { celebrate } from "#/features/footprints/celebrate";
import { openHref } from "#/features/navigation/tabs-under";
import i18n from "#/lib/i18n";
import { realtime } from "#/lib/realtime";
import { say } from "#/lib/say";
import { chatWith } from "./actions";
import { reveal, useLoudness } from "./celebrate";
import { RevealLayer } from "./reveal-layer";

/**
 * Keeps what is loaded about quests current: XP, levels, missions and badges move with the pushed
 * `QuestEvent`s, and what they are worth is celebrated (`@tokuly/core/quest/live`). After a gap in
 * the connection everything is read again (the coins with it): nothing announced what changed in
 * between.
 */
export default function QuestBackground() {
  const queryClient = useQueryClient();
  const loud = useLoudness();
  const path = useRef("");
  path.current = usePathname();

  useEffect(() => saysItself(SAID_BY.quest), []);

  useEffect(() => {
    const client = realtime();
    const moments = questMoments();
    const off = client.onFrame(({ body }) => {
      if (body.case !== "quest") return;
      applyQuestEvent(queryClient, body.value);
      const moment = moments.of(body.value, {
        path: path.current,
        loud,
        client: "app",
        i18n,
        nameOf: nameAsGiven,
        now: Date.now(),
      });
      if (!moment) return;
      if (moment.rain && loud !== "toast") celebrate(moment.rain);
      if (moment.reveal && reveal(moment.reveal, loud) !== "toast") return;
      const { id, detail } = moment;
      say(QUEST_ANSWERS, moment.say, moment.values, { id, detail, step: leads(moment.to) });
    });
    // Pushes sent before the connection was up, or while it was down, are lost: read again.
    const offWelcome = rereadOnWelcome(queryClient, client, [questKeys.all]);
    return () => {
      off();
      offWelcome();
    };
  }, [queryClient, loud]);
  return <RevealLayer />;
}

function leads(to: Moment["to"]): (() => void) | undefined {
  if (!to) return undefined;
  return "page" in to ? () => openHref(to.page) : () => void chatWith(to.chatWith);
}
