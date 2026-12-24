import { createFileRoute } from "@tanstack/react-router";
import { VlogScreen } from "#/features/moments/vlog-screen";

export const Route = createFileRoute("/_app/vlog/$vlogId")({
  // `comment`: the reply a notification leads to.
  validateSearch: (search: Record<string, unknown>): { comment?: string } =>
    typeof search.comment === "string" ? { comment: search.comment } : {},
  component: VlogRoute,
});

function VlogRoute() {
  const { vlogId } = Route.useParams();
  const { comment } = Route.useSearch();
  return <VlogScreen key={vlogId} vlogId={vlogId} commentId={comment} />;
}
