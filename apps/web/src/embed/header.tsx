import { ArrowUpRight } from "lucide-react";
import type { EmbedThing } from "#/lib/playable";

/** 44 px to the finger: 8 more than the links are high, all above them, where no play button is. */
const FINGER = "after:absolute after:inset-x-0 after:-top-2 after:bottom-0";

/**
 * What stands over the picture of every embed: the title and who it is by, and the way to the thing on
 * Tokuly. The server draws it with the page and the player draws the same one over what plays, so
 * pressing play moves nothing. In a frame so low that the row would reach the play button in its middle
 * it is one line, and the way to Tokuly its arrow alone.
 */
export function EmbedHeader({
  thing,
  title,
  onTokuly,
}: {
  thing: EmbedThing;
  /** The title, or what kind of thing it is when it has none. */
  title: string;
  onTokuly: string;
}) {
  return (
    <div className="relative flex items-start gap-3 px-3 pt-2.5 text-white [@media(max-height:8rem)]:pt-1">
      {/* Reaches below the row and takes no press: in a small frame the play button is under it. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/75 to-transparent" />
      <a
        href={thing.page}
        target="_blank"
        rel="noopener"
        className={`relative min-w-0 flex-1 hover:underline ${FINGER}`}
      >
        <span className="block truncate text-sm leading-5 font-black" data-testid="embed-title">
          {title}
        </span>
        <span className="block truncate text-xs leading-4 font-bold text-white/85 [@media(max-height:8rem)]:hidden">
          {thing.by}
        </span>
      </a>
      <a
        href={thing.page}
        target="_blank"
        rel="noopener"
        aria-label={onTokuly}
        title={onTokuly}
        className={`relative flex h-9 shrink-0 items-center gap-1 rounded-full bg-black/50 px-3 text-xs font-black hover:bg-black/70 ${FINGER}`}
      >
        <span className="[@media(max-height:8rem)]:hidden">Tokuly</span>
        <ArrowUpRight className="size-3.5" />
      </a>
    </div>
  );
}
