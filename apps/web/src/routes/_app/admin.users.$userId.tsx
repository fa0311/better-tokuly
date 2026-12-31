import { createFileRoute } from "@tanstack/react-router";
import { UserScreen } from "#/features/admin/users/user-screen";

export const Route = createFileRoute("/_app/admin/users/$userId")({ component: UserPage });

function UserPage() {
  const { userId } = Route.useParams();
  return <UserScreen key={userId} userId={userId} />;
}
