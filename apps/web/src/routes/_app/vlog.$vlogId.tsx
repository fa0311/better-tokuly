import { createFileRoute } from "@tanstack/react-router";
import { VlogScreen } from "#/features/moments/vlog-screen";

export const Route = createFileRoute("/_app/vlog/$vlogId")({
  component: VlogRoute,
});

function VlogRoute() {
  const { vlogId } = Route.useParams();
  return <VlogScreen key={vlogId} vlogId={vlogId} />;
}
