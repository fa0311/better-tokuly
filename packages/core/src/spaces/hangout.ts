import { chat, type common, type groupInvites, type spaces } from "@tokuly/api";
import { accountOf, canInvite, manages } from "../chat";

/**
 * A hangout (たまり場) as its page draws it: the voice room of a group with the group around it.
 * Nothing here is kept: the group, its members and who is asked in are the chat's to know, who is
 * inside is the room's, and each is read and pushed for itself.
 */

export interface HangoutPerson {
  user: common.UserSummary;
  owner: boolean;
  inside: boolean;
  /** The viewer may take them out: the owner anybody, an admin whoever runs nothing. */
  removable: boolean;
}

export interface Hangout {
  id: string;
  name: string;
  emoji: string;
  /** Those inside lead; the rest as the group lists them. */
  members: HangoutPerson[];
  memberCount: number;
  membersCanInvite: boolean;
  /** Asked in and not answered yet. */
  asked: { user: common.UserSummary; withdrawable: boolean }[];
  insideCount: number;
  /** A moderator closed the room: nobody can enter. */
  closed: boolean;
  viewer: {
    owner: boolean;
    manages: boolean;
    canInvite: boolean;
    /** The owner of a group that says so: closing it takes everyone's messages with it. */
    canClose: boolean;
    /** "Someone is inside" is silenced. */
    muted: boolean;
  };
}

/** The viewer's standing with the group of a room they may see: in it, or asked into it and not in yet. */
export function hangoutStanding(
  groupId: string,
  room: spaces.GroupRoom | null | undefined,
  invitations: readonly chat.GroupInvitation[] | undefined,
): { member: boolean; invitation: chat.GroupInvitation | undefined } {
  if (!room || !invitations) return { member: false, invitation: undefined };
  const invitation = invitations.find(({ conversationId }) => conversationId === groupId);
  return { member: !invitation, invitation };
}

/** `hangoutOf` what is read so far: nothing until all of it is. */
export function hangoutRead(
  {
    group,
    members,
    asked,
    room,
  }: {
    group: chat.Conversation | null | undefined;
    members: readonly { members: chat.Member[] }[] | undefined;
    asked: readonly groupInvites.InvitedToGroup[] | undefined;
    room: spaces.GroupRoom | null | undefined;
  },
  myId: string,
): Hangout | undefined {
  if (!group || !members || !asked || !room) return undefined;
  return hangoutOf({ group, members: members.flatMap((page) => page.members), asked, room }, myId);
}

export function hangoutOf(
  {
    group,
    members,
    asked,
    room,
  }: {
    group: chat.Conversation;
    members: readonly chat.Member[];
    asked: readonly groupInvites.InvitedToGroup[];
    room: spaces.GroupRoom;
  },
  myId: string,
): Hangout {
  const { OWNER, MEMBER } = chat.MemberRole;
  const role = group.viewer?.role;
  const inside = new Map(room.inside.map(({ user }, at) => [user?.id, at]));
  const people = members.flatMap((member) => {
    const user = accountOf(member.user);
    if (!user) return [];
    return {
      user,
      owner: member.role === OWNER,
      inside: inside.has(user.id),
      removable: user.id !== myId && (role === OWNER || (manages(role) && member.role === MEMBER)),
    };
  });
  const place = ({ user }: HangoutPerson) => inside.get(user.id) ?? inside.size;
  return {
    id: group.id,
    name: group.name,
    emoji: group.emoji,
    members: people.sort((a, b) => place(a) - place(b)),
    memberCount: group.memberCount,
    membersCanInvite: group.membersCanInvite,
    asked: asked.flatMap(({ user, invitedBy }) =>
      user ? [{ user, withdrawable: manages(role) || invitedBy?.id === myId }] : [],
    ),
    insideCount: room.inside.length,
    closed: room.closed,
    viewer: {
      owner: role === OWNER,
      manages: manages(role),
      canInvite: canInvite(group),
      canClose: role === OWNER && group.ownerCanClose,
      muted: room.muted,
    },
  };
}
