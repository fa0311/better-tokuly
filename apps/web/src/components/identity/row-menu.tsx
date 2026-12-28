import { Menu, type MenuAction } from "#/components/ui/menu";
import { MoreButton } from "./more-button";

/** The ⋯ at a person's row, and what it opens. Loaded on demand by the row. */
export function RowMenu({
  name,
  label,
  actions,
}: {
  name: string;
  label: string;
  actions: MenuAction[];
}) {
  return <Menu title={name} actions={actions} trigger={<MoreButton aria-label={label} />} />;
}
