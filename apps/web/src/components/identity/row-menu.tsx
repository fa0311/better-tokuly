import { Menu, type MenuAction } from "#/components/ui/menu";
import { MoreButton } from "./more-button";

/** The ⋯ at a person's row, and what it opens. Loaded on demand by the row. */
export function RowMenu({
  name,
  label,
  actions,
  asked,
}: {
  name: string;
  label: string;
  actions: MenuAction[];
  /** The ⋯ was pressed while this was loading. */
  asked: boolean;
}) {
  return (
    <Menu
      title={name}
      actions={actions}
      defaultOpen={asked}
      trigger={<MoreButton aria-label={label} />}
    />
  );
}
