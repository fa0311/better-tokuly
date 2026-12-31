import { Redirect } from "expo-router";
import { GroupInviteScreen } from "#/features/chat/join-screen";
import { InviteScreen } from "#/features/community/invite-screen";
import { InviteScreen as FriendInviteScreen } from "#/features/friends/invite-screen";
import { RoomInviteScreen } from "#/features/invites/room-screen";
import { inviteIn, SIGNED_OUT_HOME, usePendingLink } from "#/features/session/routing";
import { PartyScreen } from "#/features/video/party/party-screen";

/** An invite opened signed out: the friend or the room it is of, and the ways in. The link waits for the sign-in. */
export default function Invitation() {
  const link = usePendingLink((s) => s.link);
  const invite = link ? inviteIn(link) : null;
  switch (invite?.to) {
    case "friend":
      return <FriendInviteScreen code={invite.code} />;
    case "group":
      return <GroupInviteScreen code={invite.code} />;
    case "community":
      return <InviteScreen code={invite.code} />;
    case "party":
      return <PartyScreen code={invite.code} />;
    case "room":
      return <RoomInviteScreen code={invite.code} />;
    default:
      return <Redirect href={SIGNED_OUT_HOME} />;
  }
}
