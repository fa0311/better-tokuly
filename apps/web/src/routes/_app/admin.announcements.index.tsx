import { createFileRoute } from "@tanstack/react-router";
import { ManagedAnnouncementsScreen } from "#/features/admin/announcements/list-screen";
import { parseManagedAnnouncementsSearch } from "#/features/admin/announcements/list-search";

export const Route = createFileRoute("/_app/admin/announcements/")({
  validateSearch: parseManagedAnnouncementsSearch,
  component: AnnouncementsPage,
});

function AnnouncementsPage() {
  return <ManagedAnnouncementsScreen search={Route.useSearch()} />;
}
