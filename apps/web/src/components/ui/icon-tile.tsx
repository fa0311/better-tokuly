import type { ReactNode } from "react";
import { cn } from "#/lib/cn";

/** The tile's side, its corners, and the icon, emoji or number in it. */
const SIZES = {
  xs: "size-7 rounded-lg text-xs font-black [&>svg]:size-4",
  sm: "size-9 rounded-xl text-lg [&>svg]:size-[18px]",
  md: "size-10 rounded-xl text-xl [&>svg]:size-5",
  lg: "size-11 rounded-2xl text-2xl [&>svg]:size-[22px]",
  xl: "size-12 rounded-2xl text-2xl [&>svg]:size-6",
  "2xl": "size-14 rounded-2xl text-3xl [&>svg]:size-7",
  "3xl": "size-16 rounded-3xl text-3xl [&>svg]:size-8",
};

/** What is around it: an ink line, that line and a hard shadow (at the head of a card), or nothing. */
const LOOKS = {
  outlined: () => "border-2 border-ink",
  raised: (size: keyof typeof SIZES) => (size === "3xl" ? "sticker" : "sticker-sm"),
  plain: () => "",
};

/** The fills that are dark in the dark theme: what stands on them has the page's ink, which turns with them. */
const FOLLOWS_THEME = /surface|brand-soft/;

/**
 * The coloured square a row, a card or a tile begins with: an icon or an emoji that says what it is.
 * What is in it has the size that goes with the tile's, so it gives none of its own. `md` stands in a
 * row of settings, `lg` in other rows, `xl` before what a page or a card is about.
 */
export function IconTile({
  tint,
  size = "lg",
  look = "outlined",
  className,
  children,
  ...rest
}: {
  /** The fill, as a class (`bg-lime`), with ink on it; one that has another colour on it says so (`bg-brand text-on-brand`). */
  tint: string;
  size?: keyof typeof SIZES;
  look?: keyof typeof LOOKS;
  /** Its place and its movement (`mb-4`, `animate-wiggle`), never its shape. */
  className?: string | false;
  children: ReactNode;
  /** For an emoji that says nothing the words beside it do not. */
  "aria-hidden"?: boolean;
}) {
  return (
    <span
      {...rest}
      className={cn(
        "grid shrink-0 place-items-center",
        LOOKS[look](size),
        SIZES[size],
        tint,
        !(/text-/.test(tint) || FOLLOWS_THEME.test(tint)) && "text-[#17122b]",
        className,
      )}
    >
      {children}
    </span>
  );
}
