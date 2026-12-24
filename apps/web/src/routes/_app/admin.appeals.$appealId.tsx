import { createFileRoute } from "@tanstack/react-router";
import { AppealScreen } from "#/features/admin/appeals/appeal-screen";
import { RequireAccess } from "#/features/admin/console-layout";
import { parseChoice } from "#/features/admin/params";

// The list the appeal was opened from rides along, so that back leads there.
export const Route = createFileRoute("/_app/admin/appeals/$appealId")({
  validateSearch: (search): { status?: "answered" } => ({
    status: parseChoice(search.status, ["answered"]),
  }),
  component: AppealPage,
});

function AppealPage() {
  const { appealId } = Route.useParams();
  const { status } = Route.useSearch();
  return (
    <RequireAccess level="moderator">
      <AppealScreen key={appealId} appealId={appealId} answered={status === "answered"} />
    </RequireAccess>
  );
}
