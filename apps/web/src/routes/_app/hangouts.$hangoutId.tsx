import { createFileRoute, redirect } from "@tanstack/react-router";
import { groupPage } from "#/features/chat/opening";

// `/hangouts/<id>` and `/spaces/hangouts/<id>` are where a hangout was before it became the voice room
// of a group, kept for the notifications, reports and links that carry them.
export const Route = createFileRoute("/_app/hangouts/$hangoutId")({
  beforeLoad: ({ params }) => {
    throw redirect({ ...groupPage(params.hangoutId), replace: true });
  },
});
