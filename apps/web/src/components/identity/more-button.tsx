import { MoreHorizontal } from "lucide-react";
import type { ComponentProps } from "react";

/** The ⋯ at the end of a person's row. */
export function MoreButton(props: ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...props}
      className="grid size-11 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-3"
    >
      <MoreHorizontal className="size-5" />
    </button>
  );
}
