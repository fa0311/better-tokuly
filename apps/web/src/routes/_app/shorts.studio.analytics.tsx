import { createFileRoute, redirect } from "@tanstack/react-router";
import { parseShortNumbers } from "@tokuly/core/video/numbers";

/** Where the shorts' numbers were: they are a tab of the channel's (`/studio/analytics`). */
export const Route = createFileRoute("/_app/shorts/studio/analytics")({
  validateSearch: (search: { short?: unknown; days?: unknown }) => search,
  beforeLoad: ({ search }) => {
    throw redirect({ to: "/studio/analytics", search: parseShortNumbers(search), replace: true });
  },
});
