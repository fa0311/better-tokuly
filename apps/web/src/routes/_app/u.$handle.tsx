import { createFileRoute } from "@tanstack/react-router";
import { ProfileScreen } from "#/features/profile/profile-screen";

export const Route = createFileRoute("/_app/u/$handle")({
  // `?tab=<id>`: the profile's open tab (the first when none).
  validateSearch: (search: Record<string, unknown>): { tab?: string } =>
    typeof search.tab === "string" && search.tab ? { tab: search.tab } : {},
  component: ProfilePage,
});

function ProfilePage() {
  const { handle } = Route.useParams();
  const { tab } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <ProfileScreen
      key={handle}
      handle={handle}
      tab={tab}
      onTab={(next) => void navigate({ search: next ? { tab: next } : {}, replace: true })}
    />
  );
}
