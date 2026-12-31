import { type RefObject, useLayoutEffect, useRef } from "react";
import { Menu, type MenuAction } from "#/components/ui/menu";
import { useKeepPlace } from "./keep-place";
import { MoreButton } from "./more-button";

/** The ⋯ of a row, and what it opens. Loaded on demand by the row. */
export function RowMenu({
  name,
  label,
  actions,
  asked,
  held,
}: {
  name: string;
  label: string;
  actions: MenuAction[];
  /** The ⋯ was pressed while this was loading. */
  asked: boolean;
  /** The ⋯ that stood here while this was loading had the focus: this one takes it over. */
  held: RefObject<boolean>;
}) {
  const more = useRef<HTMLButtonElement>(null);
  const used = useRef(asked);
  useKeepPlace(more, used);
  useLayoutEffect(() => {
    if (held.current) more.current?.focus({ preventScroll: true });
    held.current = false;
  }, [held]);
  return (
    <Menu
      title={name}
      actions={actions}
      defaultOpen={asked}
      onOpenChange={(open) => {
        if (open) used.current = true;
      }}
      trigger={<MoreButton ref={more} aria-label={label} />}
    />
  );
}
