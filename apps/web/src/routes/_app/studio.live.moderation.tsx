import { createFileRoute } from "@tanstack/react-router";
import { ModerationScreen } from "#/features/live/studio/moderation-screen";

// `/studio/live/moderation?channel=<id>`: one of the person's channels, or one they moderate.
export const Route = createFileRoute("/_app/studio/live/moderation")({
  validateSearch: (search: Record<string, unknown>): { channel?: string } =>
    typeof search.channel === "string" && search.channel ? { channel: search.channel } : {},
  component: ModerationPage,
});

function ModerationPage() {
  const { channel } = Route.useSearch();
  return <ModerationScreen asked={channel} />;
}
