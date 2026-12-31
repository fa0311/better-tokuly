import { createFileRoute } from "@tanstack/react-router";
import { AuditScreen } from "#/features/admin/audit/audit-screen";
import { parseAuditSearch } from "#/features/admin/audit/audit-search";

export const Route = createFileRoute("/_app/admin/audit")({
  validateSearch: parseAuditSearch,
  component: AuditPage,
});

function AuditPage() {
  return <AuditScreen search={Route.useSearch()} />;
}
