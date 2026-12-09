import { createFileRoute } from "@tanstack/react-router";
import { SettingsGroupScreen } from "#/features/settings/shell/settings-group";

export const Route = createFileRoute("/_app/settings/group/$groupId")({ component: GroupPage });

function GroupPage() {
  const { groupId } = Route.useParams();
  return <SettingsGroupScreen groupId={groupId} />;
}
