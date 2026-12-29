import type { social } from "@tokuly/api";
import { mapFlights } from "@tokuly/core/happenings";
import {
  effectId,
  effectVibration,
  type MapEffect,
  RECAP_AFTER_MS,
  RECAP_APART_MS,
  reactionRecap,
  socialEffect,
} from "@tokuly/core/map";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import { useEffect, useLayoutEffect, useRef } from "react";
import { nameAsGiven } from "#/components/identity";
import { useVibrate } from "#/features/settings/preferences";
import { realtime } from "#/lib/realtime";
import { say } from "#/lib/say";
import { interactionClient } from "./data";
import { emitEffect, onEffect, sayEffect } from "./effects";
import { useHappenings } from "./happenings/store";
import { useReplaying } from "./replay-store";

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
    const offEffect = onEffect((effect) => {
      const id = effectId(effect);
      if (id && played.current.has(id)) return;
      if (id) played.current.add(id);
      if (id && effect.kind === "reaction") tell([effect.reaction]);
      sayEffect(effect);
      const pattern = effectVibration(effect);
      if (pattern) latest.current.vibrate(pattern);
      latest.current.play(effect);
    });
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
      offFrame();
      timers.forEach(clearTimeout);
    };
  }, [viewerId, watched]);

  // Another day than now has its own flights.
  const replaying = useReplaying();
  const now = watched && !replaying;
  useEffect(() => {
    if (!now) return;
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
  }, [viewerId, now]);
}
