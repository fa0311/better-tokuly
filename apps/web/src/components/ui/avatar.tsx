import { faceTint, type IdentityProps, personaColor } from "@tokuly/core/identity";
import { useState } from "react";
import { useIdentity } from "#/components/identity/held";
import { cn } from "#/lib/cn";
import { pictureUrl } from "#/lib/picture";

const SIZES = {
  xs: "size-6 rounded-[0.45rem] text-[10px]",
  sm: "size-8 rounded-[0.6rem] text-xs",
  md: "size-11 rounded-[0.85rem] text-sm",
  /** In a page's bar: a phone's leaves the room to the name. */
  bar: "size-9 rounded-[0.7rem] text-xs sm:size-11 sm:rounded-[0.85rem] sm:text-sm",
  lg: "size-16 rounded-[1.15rem] text-xl",
  xl: "size-24 rounded-[1.6rem] text-3xl",
} as const;

/** Fallback tile colours, picked from the user ID so a person keeps theirs. */
const TINTS = [
  "bg-brand text-on-brand",
  "bg-lime text-[#17122b]",
  "bg-pink text-[#17122b]",
  "bg-sky text-[#17122b]",
  "bg-sun text-[#17122b]",
  "bg-coral text-[#17122b]",
  "bg-mint text-[#17122b]",
];

const PIXELS = { xs: 24, sm: 32, md: 44, bar: 44, lg: 64, xl: 96 } as const;

export interface AvatarProps extends IdentityProps {
  size?: keyof typeof SIZES;
  /** Draws the ink outline that makes the avatar a "sticker" (map pins, headers). */
  outlined?: boolean;
  /** Green dot: the person has the app open. */
  online?: boolean;
  className?: string;
}

/**
 * A person's or a channel's face, never a link: a rounded square, like the original Tokuly map
 * marker. Falls back to their initial on a colour derived from their ID, also when the picture
 * does not load; a persona of an anonymous group is an emoji on its colour. Features show people with `UserFace` (`#/components/identity`), which links it.
 */
export function Avatar({ size = "md", outlined, online, className, ...who }: AvatarProps) {
  const user = useIdentity(who);
  const name = user?.name || "?";
  const persona = user?.persona;
  const [failed, setFailed] = useState<string>();
  // The smallest stored variant that covers the face on a 2x screen.
  const picked = user?.deleted ? undefined : pictureUrl(user?.image, PIXELS[size]);
  const url = picked === failed ? undefined : picked;
  return (
    // `align-top`: the height of the line around it does not hang on the letter in it.
    <span className={cn("relative inline-block shrink-0 align-top", className)}>
      <span
        className={cn(
          "grid place-items-center overflow-hidden font-black",
          SIZES[size],
          outlined && "sticker-sm",
          !url &&
            !persona &&
            (user?.deleted
              ? "bg-surface-3 text-ink-faint"
              : TINTS[faceTint(user?.id ?? name, TINTS.length)]),
        )}
        style={
          persona
            ? { background: personaColor(persona.color) }
            : url && user?.image?.dominantColor
              ? { background: user.image.dominantColor }
              : undefined
        }
      >
        {url ? (
          <img
            src={url}
            alt=""
            className="size-full object-cover"
            loading="lazy"
            decoding="async"
            draggable={false}
            onError={() => setFailed(url)}
          />
        ) : (
          <span aria-hidden className={persona && "scale-125"}>
            {persona?.emoji ?? (user?.deleted ? "?" : Array.from(name)[0]?.toUpperCase())}
          </span>
        )}
      </span>
      {online && (
        <span
          className="absolute -end-0.5 -bottom-0.5 size-3 rounded-full border-2 border-surface bg-success"
          role="img"
          aria-label="online"
        />
      )}
    </span>
  );
}
