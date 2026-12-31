import { createFileRoute } from "@tanstack/react-router";
import { UsersScreen } from "#/features/admin/users/users-screen";
import { parseUsersSearch } from "#/features/admin/users/users-search";

export const Route = createFileRoute("/_app/admin/users/")({
  validateSearch: parseUsersSearch,
  component: UsersPage,
});

function UsersPage() {
  return <UsersScreen search={Route.useSearch()} />;
}
