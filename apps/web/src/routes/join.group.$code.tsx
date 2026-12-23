import { createFileRoute } from "@tanstack/react-router";
import { GroupInviteScreen } from "#/features/chat/invite-screen";

/**
 * `/join/group/<invite code>`: what an invite to a group chat opens, as a
 * link or a QR code. It shows the group — also to someone without an
 * account, who is sent through sign-up and comes back here — so it lives
 * outside the signed-in layout and renders in the browser only.
 */
export const Route = createFileRoute("/join/group/$code")({
  ssr: false,
  component: GroupInvitePage,
});

function GroupInvitePage() {
  const { code } = Route.useParams();
  return <GroupInviteScreen key={code} code={code} />;
}
