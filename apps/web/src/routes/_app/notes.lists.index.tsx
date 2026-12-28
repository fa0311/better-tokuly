import { createFileRoute } from "@tanstack/react-router";
import { type GroupKind, groupKind } from "@tokuly/core/friends";
import { GroupsScreen } from "#/features/groups/groups-screen";

/** `/notes/lists`: the page of groups of people, on the lists whose notes one reads. `?kind=` is another chip. */
export const Route = createFileRoute("/_app/notes/lists/")({
  validateSearch: (search: Record<string, unknown>): { kind?: GroupKind } => {
    const kind = groupKind(search.kind);
    return kind && kind !== "noteLists" ? { kind } : {};
  },
  component: GroupsPage,
});

function GroupsPage() {
  const { kind = "noteLists" } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <GroupsScreen
      section="notes"
      kind={kind}
      onKind={(next) =>
        void navigate({ search: next === "noteLists" ? {} : { kind: next }, replace: true })
      }
    />
  );
}
