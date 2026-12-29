import { drawn } from "@tokuly/core/icons";
import {
  CATEGORY_FILLS,
  CATEGORY_ICON_SHAPES,
  categoryLook,
} from "@tokuly/core/notifications/looks";
import { FILL_CLASS, ON_FILL } from "@tokuly/core/tokens/tints";
import { createLucideIcon } from "lucide-react";
import { cn } from "#/lib/cn";

const ICONS = drawn(createLucideIcon, CATEGORY_ICON_SHAPES);

const ON_CLASS = {
  white: "text-white",
  "ink-on-bright": "text-[#17122b]",
  "on-brand": "text-on-brand",
  ink: "text-ink",
};

const SIZES = {
  /** Corner badge on an avatar. */
  xs: { box: "size-5 rounded-full border-2 border-surface", icon: "size-3" },
  /** Before the word of a tab. */
  tab: { box: "size-5 rounded-md", icon: "size-3" },
  sm: { box: "size-8 rounded-[0.6rem]", icon: "size-4" },
  /** Stands in for the avatar when nobody caused the notification. */
  md: { box: "size-11 rounded-[0.85rem]", icon: "size-5" },
} as const;

/** The icon bubble of a notification category. */
export function CategoryIcon({
  category,
  size = "sm",
  className,
}: {
  category: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const look = categoryLook(category);
  const fill = CATEGORY_FILLS[look];
  const Icon = ICONS[look];
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center",
        SIZES[size].box,
        FILL_CLASS[fill],
        ON_CLASS[ON_FILL[fill]],
        className,
      )}
    >
      <Icon className={SIZES[size].icon} />
    </span>
  );
}
