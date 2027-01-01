import type { search } from "@tokuly/api";
import { drawn } from "@tokuly/core/icons";
import { isKind, kindSlug } from "@tokuly/core/search";
import { KIND_FILLS, KIND_ICON_SHAPES } from "@tokuly/core/search/looks";
import { FILL_CLASS, ON_FILL } from "@tokuly/core/tokens/tints";
import { createLucideIcon } from "lucide-react";
import { cn } from "#/lib/cn";

const ICONS = drawn(createLucideIcon, KIND_ICON_SHAPES);

const ON_CLASS = {
  white: "text-white",
  "ink-on-bright": "text-[#17122b]",
  "on-brand": "text-on-brand",
  ink: "text-ink",
};

/** A kind's icon in a small rounded tile (suggestion rows, results without an image). */
export function KindTile({
  kind,
  className,
  iconClassName,
}: {
  kind: search.SearchKind;
  className?: string;
  iconClassName?: string;
}) {
  const slug = isKind(kind) ? kindSlug(kind) : "notes";
  const fill = KIND_FILLS[slug];
  const Icon = ICONS[slug];
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-[0.85rem]",
        FILL_CLASS[fill],
        ON_CLASS[ON_FILL[fill]],
        className,
      )}
    >
      <Icon className={cn("size-5", iconClassName)} />
    </span>
  );
}
