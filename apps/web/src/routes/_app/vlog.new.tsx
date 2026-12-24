import { createFileRoute } from "@tanstack/react-router";
import { VlogCaptureScreen } from "#/features/moments/vlog-capture";

export const Route = createFileRoute("/_app/vlog/new")({
  /** `group`: the group chat it is filmed for. */
  validateSearch: ({ group }: Record<string, unknown>): { group?: string } =>
    typeof group === "string" && group ? { group } : {},
  component: VlogNewRoute,
});

function VlogNewRoute() {
  return <VlogCaptureScreen group={Route.useSearch().group} />;
}
