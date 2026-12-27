import { createFileRoute } from "@tanstack/react-router";
import { FriendsScreen } from "#/features/friends/friends-screen";
import { parseFriendsSearch } from "#/features/friends/tabs";

export const Route = createFileRoute("/_app/friends")({
  validateSearch: parseFriendsSearch,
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
