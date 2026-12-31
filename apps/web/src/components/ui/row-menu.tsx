import { type RefObject, useLayoutEffect, useRef } from "react";
import { Menu, type MenuAction } from "#/components/ui/menu";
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
  useLayoutEffect(() => {
    if (held.current) more.current?.focus({ preventScroll: true });
    held.current = false;
  }, [held]);
  return (
    <Menu
      title={name}
      actions={actions}
      defaultOpen={asked}
      trigger={<MoreButton ref={more} aria-label={label} />}
    />
  );
}
