import { type Catalog, type CatalogEmoji, stillUrl } from "@tokuly/core/emoji";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { cn } from "#/lib/cn";
import { useCatalog } from "./catalog";
import { useMotionAllowed, useShowSensitive, watchVisibility } from "./prefs";

export interface EmojiImageProps {
  emoji: CatalogEmoji;
  /** The height it is drawn at, in CSS pixels: picks the rendition to load. Default 24. */
  size?: number;
  /** Sizing classes. Without any it is as tall as the text around it. */
  className?: string;
  /** Show a sensitive emoji as it is, whatever the person's setting (its own page, a moderator's table). */
  reveal?: boolean;
  /** Never move, even when the emoji is animated (a dense grid). */
  still?: boolean;
}

/**
 * The picture of a custom emoji. An animated one moves only while it is on
 * screen and only if the person did not ask for less movement; otherwise its
 * still rendition is shown. Sensitive emoji are blurred until the person
 * chooses to see them.
 */
export function EmojiImage({ emoji, size = 24, className, reveal, still }: EmojiImageProps) {
  const image = useRef<HTMLImageElement>(null);
  const motionAllowed = useMotionAllowed();
  const showSensitive = useShowSensitive();
  const mayMove = emoji.animated && motionAllowed && !still;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!mayMove || !image.current) return;
    return watchVisibility(image.current, setVisible);
  }, [mayMove]);

  const code = `:${emoji.name}:`;
  return (
    <img
      ref={image}
      src={mayMove && visible ? emoji.url : stillUrl(emoji, size)}
      // The shortcode is the text alternative, so copying a sentence keeps its emoji.
      alt={code}
      title={code}
      data-emoji={emoji.name}
      data-playing={mayMove && visible ? "" : undefined}
      loading="lazy"
      decoding="async"
      draggable={false}
      // Its room in the line is there before the picture, and stays when the picture does not load.
      style={{ "--ratio": emoji.ratio } as CSSProperties}
      className={cn(
        "inline-block h-[1.35em] w-[calc(1.35em*var(--ratio,1))] max-w-none object-contain align-[-0.3em]",
        emoji.sensitive && !reveal && !showSensitive && "blur-[0.22em]",
        className,
      )}
    />
  );
}

/**
 * The picture of an emoji this server's catalogue does not have (another server's), as tall as the
 * text around it. What its proxy hands out says no size, so it has the room of a square one: from
 * the start, and when it does not load.
 */
export function EmojiPicture({ code, url }: { code: string; url: string }) {
  return (
    <img
      src={url}
      alt={code}
      title={code}
      loading="lazy"
      className="inline-block size-[1.35em] max-w-none overflow-hidden object-contain align-[-0.3em]"
    />
  );
}

/**
 * The room of an emoji while the catalogue is on its way: which picture belongs to the code is not
 * known yet, and the code itself, much longer, would break the line elsewhere than the picture does.
 */
export function EmojiRoom({ code, className }: { code: string; className?: string }) {
  return (
    <span className={cn("inline-block h-[1.35em] w-[1.35em] align-[-0.3em]", className)}>
      <span className="sr-only">{code}</span>
    </span>
  );
}

/** Whether the catalogue is still on its way: nobody knows yet which codes are emoji. */
export const catalogPending = (catalog: Catalog) =>
  catalog.emojis.length === 0 && (catalog.status === "idle" || catalog.status === "loading");

export interface EmojiProps {
  /** A custom emoji's name, with or without colons (`neko` or `:neko:`). */
  name: string;
  size?: number;
  className?: string;
}

/**
 * One custom emoji by name: `<Emoji name="neko" />`. While the catalogue is
 * on its way its room is kept; when it has no emoji of that name the
 * shortcode is shown as text.
 */
export function Emoji({ name, size, className }: EmojiProps) {
  const catalog = useCatalog();
  const bare = name.replace(/^:|:$/g, "").toLowerCase();
  const entry = catalog.byName.get(bare);
  if (!entry && catalogPending(catalog))
    return <EmojiRoom code={`:${bare}:`} className={className} />;
  if (!entry) return <span className={className}>:{bare}:</span>;
  return <EmojiImage emoji={entry} size={size} className={className} />;
}
