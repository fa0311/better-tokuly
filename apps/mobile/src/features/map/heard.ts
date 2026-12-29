import { useQueryClient } from "@tanstack/react-query";
import type { social } from "@tokuly/api";
import { mapFlights } from "@tokuly/core/happenings";
import {
  effectId,
  effectVibration,
  type MapEffect,
  RECAP_AFTER_MS,
  RECAP_APART_MS,
  reactionRecap,
  SAID_WITH_EFFECTS,
  socialEffect,
} from "@tokuly/core/map";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import { withStampName } from "@tokuly/core/map/stamp-picture";
import { saysItself } from "@tokuly/core/notifications/said-here";
import { useEffect, useLayoutEffect, useRef } from "react";
import { nameAsGiven } from "#/components/identity";
import { useVibrate } from "#/features/settings/preferences";
import { storeClient } from "#/features/stamps/data";
import { realtime } from "#/lib/realtime";
import { say } from "#/lib/say";
import { interactionClient } from "./data";
import { emitEffect, onEffect, sayEffect } from "./effects";
import { useHappenings } from "./happenings/store";

/**
 * What the map plays while it is looked at: each effect as it comes, said in words and felt too,
 * and once the reactions that were thrown while nobody looked. The server hears which of those were
 * played: they do not come back, on no device.
 */
export function useHeard(
  viewerId: string,
  watched: boolean,
  play: (effect: MapEffect) => void,
): void {
  const queryClient = useQueryClient();
  const vibrate = useVibrate();
  const latest = useRef({ play, vibrate });
  useLayoutEffect(() => {
    latest.current = { play, vibrate };
  });
  const played = useRef(new Set<string>());

  useEffect(() => {
    if (!viewerId || !watched) return;
    const client = interactionClient();
    const timers: ReturnType<typeof setTimeout>[] = [];
    let live = true;
    const tell = (reactions: readonly social.MapReaction[]) => {
      for (const { id } of reactions) played.current.add(id);
      // Not heard: they play once more when the app is next opened, no worse.
      client.ackMapReactions({ reactionIds: reactions.map(({ id }) => id) }).catch(() => undefined);
    };
    const heard = (effect: MapEffect) => {
      // Left while a stamp's name was looked up: it was not seen, and comes with the next recap.
      if (!live) return;
      const id = effectId(effect);
      if (id && played.current.has(id)) return;
      if (id) played.current.add(id);
      if (id && effect.kind === "reaction") tell([effect.reaction]);
      sayEffect(effect);
      const pattern = effectVibration(effect);
      if (pattern) latest.current.vibrate(pattern);
      latest.current.play(effect);
    };
    const offEffect = onEffect((effect) => withStampName(queryClient, storeClient, effect, heard));
    const offSaid = saysItself(SAID_WITH_EFFECTS);
    const offFrame = realtime().onFrame(({ topic, body }) => {
      if (topic || body.case !== "social") return;
      const effect = socialEffect(body.value.event, viewerId);
      if (effect) emitEffect(effect);
    });
    const catchUp = async () => {
      const { reactions } = await client.listPendingMapReactions({});
      const recap =
        live && reactionRecap(reactions, played.current, (user) => nameAsGiven({ user }));
      if (!recap) return;
      tell(recap.fresh);
      say(MAP_ANSWERS, recap.words.key, recap.words.values);
      recap.plays.forEach((reaction, index) => {
        const after = RECAP_AFTER_MS + index * RECAP_APART_MS;
        const one: MapEffect = { kind: "reaction", reaction, direction: "incoming" };
        timers.push(setTimeout(() => latest.current.play(one), after));
      });
    };
    // Not read this time: it is on the next visit.
    catchUp().catch(() => undefined);
    return () => {
      live = false;
      offEffect();
      offSaid();
      offFrame();
      timers.forEach(clearTimeout);
    };
  }, [viewerId, watched, queryClient]);

  // In a replay too, where nothing of it moves (`useMotion`): a gift is said all the same.
  useEffect(() => {
    if (!watched) return;
    const flights = mapFlights({
      viewerId,
      people: () => useHappenings.getState().layer.people,
      emit: emitEffect,
    });
    const off = realtime().onFrame(flights.hear);
    return () => {
      off();
      flights.stop();
    };
  }, [viewerId, watched]);
}
