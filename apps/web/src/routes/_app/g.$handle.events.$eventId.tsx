import { createFileRoute, redirect } from "@tanstack/react-router";

/**
 * `/g/<handle>/events/<event>`: where a community's plan was when it was an event. Links to it are
 * out there; the plan kept the event's ID, and a comment's address (`?comment=`) goes along.
 */
export const Route = createFileRoute("/_app/g/$handle/events/$eventId")({
  beforeLoad: ({ params, search }) => {
    throw redirect({
      to: "/plans/$planId",
      params: { planId: params.eventId },
      search,
      replace: true,
    });
  },
});
