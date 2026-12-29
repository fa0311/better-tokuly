import { createFileRoute, redirect } from "@tanstack/react-router";
import { groupPage } from "#/features/chat/opening";

// Where a hangout was before it became the voice room of a group, and what the server still calls it.
export const Route = createFileRoute("/_app/spaces/hangouts/$hangoutId")({
  beforeLoad: ({ params }) => {
    throw redirect({ ...groupPage(params.hangoutId), replace: true });
  },
});
