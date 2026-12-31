import { createFileRoute } from "@tanstack/react-router";
import { ServerSettingsScreen } from "#/features/admin/settings/settings-screen";
import { parseSettingsSearch } from "#/features/admin/settings/settings-search";

export const Route = createFileRoute("/_app/admin/settings")({
  validateSearch: parseSettingsSearch,
  component: SettingsPage,
});

function SettingsPage() {
  return <ServerSettingsScreen search={Route.useSearch()} />;
}
