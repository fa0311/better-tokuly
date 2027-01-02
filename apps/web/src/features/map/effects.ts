import { effectHub, type MapNews } from "@tokuly/core/map";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import { nameAsGiven } from "#/components/identity";
import { dopamineFactor } from "#/lib/appearance";
import { useMediaQuery } from "#/lib/media-query";
import { say, tell } from "#/lib/say";
import { useHappenings } from "./happenings-store";
import { isReplaying } from "./replay-store";

/** How lively script-driven motion may be: the ドパガキ度 factor; 0 when the device asks for reduced motion, the map is calm, or it shows another day than now. */
export function motionFactor(): number {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return 0;
  return useHappenings.getState().calm || isReplaying() ? 0 : dopamineFactor();
}

/** `motionFactor` for what draws by it: again when the device's setting or the calm switch changes. */
export function useMotion(): number {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const calm = useHappenings((state) => state.calm);
  return reduced || calm ? 0 : dopamineFactor();
}

/** What happens on the map for a moment (`effectHub` of `@tokuly/core/map`). */
export const { emitEffect, onEffect, sayEffect } = effectHub(
  (user) => nameAsGiven({ user }),
  (line, values) => say(MAP_ANSWERS, line, values),
);

const boards = new Set<(news: MapNews) => void>();

/** Where the open map writes what it says: until the returned function is called, `sayNews` says it there. */
export function onNews(board: (news: MapNews) => void): () => void {
  boards.add(board);
  return () => void boards.delete(board);
}

/**
 * Says what happened to somebody on the map: on the open map, which shows the rest of it, and in a toast
 * with the way there where there is none (the deck).
 */
export function sayNews(news: MapNews, open: (path: string) => void): void {
  const { path } = news;
  if (boards.size === 0) tell(news, { step: path ? () => open(path) : undefined });
  for (const board of boards) board(news);
}
