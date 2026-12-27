import { createFileRoute, redirect } from "@tanstack/react-router";

// `/hangouts/<id>` is an earlier address of a hangout, kept for the notifications, reports and links
// that carry it; its page lives with the rooms.
export const Route = createFileRoute("/_app/hangouts/$hangoutId")({
  beforeLoad: ({ params }) => {
    throw redirect({
      to: "/spaces/hangouts/$hangoutId",
      params: { hangoutId: params.hangoutId },
      replace: true,
    });
  },
});
