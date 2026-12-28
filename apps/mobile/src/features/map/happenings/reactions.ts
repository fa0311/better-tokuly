import type { social } from "@tokuly/api";
import { reactionLook, reactionRecap } from "@tokuly/core/map";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import { useEffect, useLayoutEffect, useRef } from "react";
import { nameAsGiven } from "#/components/identity";
import { realtime } from "#/lib/realtime";
import { say } from "#/lib/say";
import { interactionClient } from "../data";

const RECAP_AFTER_MS = 600;
const RECAP_APART_MS = 450;

/**
 * Reactions thrown at the viewer: each plays as it arrives while the map is looked at, and what
 * arrived otherwise plays once when it is looked at again. All are said in words too, for whom
 * nothing moves, and the server hears what was played: it does not come back, on no device.
 */
export function useReactions(
  viewerId: string,
  watched: boolean,
  play: (reaction: social.MapReaction) => void,
): void {
  const latest = useRef(play);
  useLayoutEffect(() => {
    latest.current = play;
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
    const off = realtime().onFrame(({ topic, body }) => {
      if (topic || body.case !== "social" || body.value.event.case !== "mapReaction") return;
      const reaction = body.value.event.value;
      if (played.current.has(reaction.id)) return;
      tell([reaction]);
      latest.current(reaction);
      say(MAP_ANSWERS, "reactions.received", {
        name: nameAsGiven({ user: reaction.from }),
        reaction: reactionLook(reaction).label,
      });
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
        timers.push(setTimeout(() => latest.current(reaction), after));
      });
    };
    // Not read this time: it is on the next visit.
    catchUp().catch(() => undefined);
    return () => {
      live = false;
      off();
      timers.forEach(clearTimeout);
    };
  }, [viewerId, watched]);
}
