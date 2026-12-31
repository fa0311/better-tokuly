import { createFileRoute } from "@tanstack/react-router";
import { AdminNewsScreen } from "#/features/news/admin/admin-news-screen";
import { validateNewsAdminSearch } from "#/features/news/admin/admin-search";

export const Route = createFileRoute("/_app/admin/news")({
  validateSearch: validateNewsAdminSearch,
  component: AdminPage,
});

function AdminPage() {
  return <AdminNewsScreen tab={Route.useSearch().tab ?? "sources"} />;
}
