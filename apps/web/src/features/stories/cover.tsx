import type { common } from "@tokuly/api";
import { Link2 } from "lucide-react";
import { cn } from "#/lib/cn";
import { pictureUrl } from "#/lib/picture";

/** What stands behind a card in a story, and for a story that has no picture. */
export const STORY_GROUND = "bg-gradient-to-tr from-sun via-pink to-brand";

/** The picture of a story or a highlight, filling its tile; one of things only shows the ground of its cards. */
export function StoryCover({
  image,
  width,
  className,
}: {
  image: common.Image | undefined;
  /** How wide the tile is, in CSS pixels. */
  width: number;
  className?: string;
}) {
  if (!image?.url)
    return (
      <span
        aria-hidden
        className={cn("grid size-full place-items-center text-white", STORY_GROUND, className)}
        data-testid="story-no-picture"
      >
        <Link2 className="size-1/3 max-w-10" />
      </span>
    );
  return (
    <img
      src={pictureUrl(image, width)}
      alt=""
      loading="lazy"
      className={cn("size-full object-cover", className)}
    />
  );
}
