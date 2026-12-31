import { createFileRoute } from "@tanstack/react-router";
import { FlagsScreen } from "#/features/admin/flags/flags-screen";
import { parseFlagsSearch } from "#/features/admin/flags/flags-search";

export const Route = createFileRoute("/_app/admin/flags")({
  validateSearch: parseFlagsSearch,
  component: FlagsPage,
});

function FlagsPage() {
  return <FlagsScreen search={Route.useSearch()} />;
}
