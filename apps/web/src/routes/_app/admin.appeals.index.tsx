import { createFileRoute } from "@tanstack/react-router";
import { AppealsScreen } from "#/features/admin/appeals/appeals-screen";
import { parseChoice } from "#/features/admin/params";

export const Route = createFileRoute("/_app/admin/appeals/")({
  validateSearch: (search): { status?: "answered" } => ({
    status: parseChoice(search.status, ["answered"]),
  }),
  component: AppealsPage,
});

function AppealsPage() {
  const { status } = Route.useSearch();
  return <AppealsScreen answered={status === "answered"} />;
}
