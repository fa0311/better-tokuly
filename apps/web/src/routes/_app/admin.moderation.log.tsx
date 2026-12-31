import { createFileRoute } from "@tanstack/react-router";
import { ModerationLogScreen } from "#/features/admin/moderation/log-screen";
import { parseLogSearch } from "#/features/admin/moderation/log-search";

export const Route = createFileRoute("/_app/admin/moderation/log")({
  validateSearch: parseLogSearch,
  component: LogPage,
});

function LogPage() {
  return <ModerationLogScreen search={Route.useSearch()} />;
}
