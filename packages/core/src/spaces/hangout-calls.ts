import type { QueryClient } from "@tanstack/query-core";
import { chat, type groupInvites, type spaces } from "@tokuly/api";
import { chatKeys, dropConversation, putAnswer, putConversation } from "../chat";
import { type ClientSource, pushTo, reread } from "../query";
import { answerGroupRoom, forgetGroupRoom } from "./cache";
import { spacesKeys } from "./keys";

/**
 * What a person does to a hangout, with what each answer changes in the cache. A hangout is a group
 * (`./hangout`): whoever is in it, asked or in charge is changed where every group's are.
 */

export interface HangoutClients {
  group: ClientSource<typeof chat.ConversationService>;
  invites: ClientSource<typeof groupInvites.GroupInviteService>;
  room: ClientSource<typeof spaces.GroupRoomService>;
}

export interface HangoutSettings {
  name: string;
  emoji: string;
  membersCanInvite: boolean;
}

export function hangoutCalls(queryClient: QueryClient, { group, invites, room }: HangoutClients) {
  const people = (conversationId: string) =>
    reread(queryClient, [chatKeys.members(conversationId), chatKeys.invited(conversationId)]);
  const rooms = () => reread(queryClient, [spacesKeys.groupRooms]);
  const gone = (conversationId: string) => {
    dropConversation(queryClient, conversationId);
    forgetGroupRoom(queryClient, conversationId);
  };

  return {
    /** A group with what makes it a hangout: people are asked, its links are for friends, and its owner may close it. */
    async make(settings: HangoutSettings, memberIds: string[]) {
      const { conversation } = await group().createGroup({
        ...settings,
        memberIds,
        asksFirst: true,
        linksForFriends: true,
        ownerCanClose: true,
      });
      if (conversation) putConversation(queryClient, conversation);
      void rooms();
      return conversation;
    },

    async change(conversationId: string, settings: HangoutSettings) {
      await putAnswer(queryClient, conversationId, () =>
        group().updateGroup({ conversationId, ...settings }),
      );
      // Turning the members' links off ends those there are.
      void reread(queryClient, [chatKeys.invites(conversationId), spacesKeys.groupRooms]);
    },

    /** Resolves to how many are asked now, or in at once where the group does not ask. */
    async ask(conversationId: string, userIds: string[]) {
      const { added, invitedCount } = await putAnswer(queryClient, conversationId, () =>
        group().addMembers({ conversationId, userIds }),
      );
      void people(conversationId);
      return added.length + invitedCount;
    },

    async answer(conversationId: string, accept: boolean) {
      await putAnswer(queryClient, conversationId, () =>
        invites().respondToGroupInvitation({ conversationId, accept }),
      );
      pushTo<chat.GroupInvitation[]>(queryClient, chatKeys.invitations, (held) =>
        held.filter((invitation) => invitation.conversationId !== conversationId),
      );
      if (accept) void rooms();
      else forgetGroupRoom(queryClient, conversationId);
    },

    async takeBack(conversationId: string, userId: string) {
      await invites().withdrawGroupInvitation({ conversationId, userId });
      void people(conversationId);
    },

    async remove(conversationId: string, userId: string) {
      await putAnswer(queryClient, conversationId, () =>
        group().removeMember({ conversationId, userId }),
      );
      void people(conversationId);
    },

    async handOver(conversationId: string, userId: string) {
      await group().setMemberRole({ conversationId, userId, role: chat.MemberRole.OWNER });
      void reread(queryClient, [
        chatKeys.conversation(conversationId),
        chatKeys.members(conversationId),
      ]);
    },

    /** "Someone is inside" alone: the group's messages have a mute of their own. */
    mute: (groupId: string, muted: boolean) =>
      answerGroupRoom(queryClient, groupId, room().setGroupRoomMuted({ groupId, muted })),

    async quit(conversationId: string) {
      await group().leaveConversation({ conversationId });
      gone(conversationId);
    },

    async close(conversationId: string) {
      await group().closeGroup({ conversationId });
      gone(conversationId);
    },
  };
}
