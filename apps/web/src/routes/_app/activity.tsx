import { createFileRoute, redirect } from "@tanstack/react-router";
import { ActivityScreen } from "#/features/notes/feed/activity-screen";
import { parseActivitySearch } from "#/features/notes/feed/activity-search";

/**
 * `?tab=friends` is what friends have been doing, `?tab=reports` the viewer's reports. Their own log
 * is a kind of ふりかえり.
 */
export const Route = createFileRoute("/_app/activity")({
  validateSearch: parseActivitySearch,
  beforeLoad: ({ search }) => {
    if (!search.tab) throw redirect({ to: "/lookback", search: { kind: "log" }, replace: true });
  },
  component: ActivityPage,
});

function ActivityPage() {
  const { tab = "friends" } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <ActivityScreen
      tab={tab}
      onTabChange={(next) => void navigate({ search: { tab: next }, replace: true })}
    />
  );
}
