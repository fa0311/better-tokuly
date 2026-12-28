import { createFileRoute } from "@tanstack/react-router";
import { type GroupKind, groupKind } from "@tokuly/core/friends";
import { GroupsScreen } from "#/features/groups/groups-screen";

/** `/circles`: the page of groups of people, on those that decide who sees a thing. `?kind=` is another chip. */
export const Route = createFileRoute("/_app/circles/")({
  validateSearch: (search: Record<string, unknown>): { kind?: GroupKind } => {
    const kind = groupKind(search.kind);
    return kind && kind !== "circles" ? { kind } : {};
  },
  component: GroupsPage,
});

function GroupsPage() {
  const { kind = "circles" } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <GroupsScreen
      section="friends"
      kind={kind}
      onKind={(next) =>
        void navigate({ search: next === "circles" ? {} : { kind: next }, replace: true })
      }
    />
  );
}
