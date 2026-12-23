import { createFileRoute } from "@tanstack/react-router";
import { FriendsScreen } from "#/features/friends/friends-screen";
import { FRIENDS_TABS, type FriendsTab } from "#/features/friends/tabs";

export const Route = createFileRoute("/_app/friends")({
  // `?tab=find`: where every "add friends" of the app leads.
  validateSearch: (search: Record<string, unknown>): { tab?: FriendsTab } => {
    const tab = FRIENDS_TABS.find((known) => known === search.tab);
    return tab && tab !== "friends" ? { tab } : {};
  },
  component: FriendsPage,
});

function FriendsPage() {
  const { tab } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <FriendsScreen
      tab={tab ?? "friends"}
      onTab={(next) =>
        void navigate({ search: next === "friends" ? {} : { tab: next }, replace: true })
      }
    />
  );
}
