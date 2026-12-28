import { createFileRoute } from "@tanstack/react-router";
import { RoomInviteScreen } from "#/features/invites/room-screen";

/**
 * `/join/room/<code>`: what a link to a hangout, a space or a study room opens, also for someone
 * without an account, who comes back here after signing up; so it lives outside the signed-in
 * layout and renders in the browser only.
 */
export const Route = createFileRoute("/join/room/$code")({ ssr: false, component: RoomInvitePage });

function RoomInvitePage() {
  const { code } = Route.useParams();
  return <RoomInviteScreen key={code} code={code} />;
}
