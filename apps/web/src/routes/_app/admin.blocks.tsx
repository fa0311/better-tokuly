import { createFileRoute } from "@tanstack/react-router";
import { AccessBlocksScreen } from "#/features/admin/access-blocks/access-blocks-screen";
import { parseAccessBlocksSearch } from "#/features/admin/access-blocks/access-blocks-search";
import { RequireAccess } from "#/features/admin/console-layout";

export const Route = createFileRoute("/_app/admin/blocks")({
  validateSearch: parseAccessBlocksSearch,
  component: AccessBlocksPage,
});

function AccessBlocksPage() {
  return (
    <RequireAccess level="moderator">
      <AccessBlocksScreen search={Route.useSearch()} />
    </RequireAccess>
  );
}
