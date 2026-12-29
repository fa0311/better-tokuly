import type { QueryClient } from "@tanstack/query-core";
import type { chat, groupInvites, spaces } from "@tokuly/api";
import { chatKeys, dropConversation, putAnswer, putConversation } from "../chat";
import type { createGroupRequest } from "../chat/group-form";
import { type ClientSource, pushTo, reread } from "../query";
import { answerGroupRoom, forgetGroupRoom } from "./cache";
import { spacesKeys } from "./keys";

/**
 * What a person does to a group that its voice room hears of too, with what each answer changes in
 * the cache of both.
 */

export interface GroupClients {
  group: ClientSource<typeof chat.ConversationService>;
  invites: ClientSource<typeof groupInvites.GroupInviteService>;
  room: ClientSource<typeof spaces.GroupRoomService>;
}

export function groupCalls(queryClient: QueryClient, { group, invites, room }: GroupClients) {
  const rooms = () => void reread(queryClient, [spacesKeys.groupRooms]);
  const gone = (conversationId: string) => {
    dropConversation(queryClient, conversationId);
    forgetGroupRoom(queryClient, conversationId);
  };
  return {
    async make(request: ReturnType<typeof createGroupRequest>) {
      const { conversation } = await group().createGroup(request);
      if (conversation) putConversation(queryClient, conversation);
      rooms();
      return conversation;
    },

    /** Answers the invitation the person holds to a group that asks first. */
    async answer(conversationId: string, accept: boolean) {
      await putAnswer(queryClient, conversationId, () =>
        invites().respondToGroupInvitation({ conversationId, accept }),
      );
      pushTo<chat.GroupInvitation[]>(queryClient, chatKeys.invitations, (held) =>
        held.filter((invitation) => invitation.conversationId !== conversationId),
      );
      if (accept)
        void reread(queryClient, [spacesKeys.groupRooms, chatKeys.conversation(conversationId)]);
      else forgetGroupRoom(queryClient, conversationId);
    },

    async takeBack(conversationId: string, userId: string) {
      await invites().withdrawGroupInvitation({ conversationId, userId });
      void reread(queryClient, [chatKeys.invited(conversationId)]);
    },

    /** "Someone is inside" alone: the group's messages have a mute of their own. */
    mute: (groupId: string, muted: boolean) =>
      answerGroupRoom(queryClient, groupId, room().setGroupRoomMuted({ groupId, muted })),

    async leave(conversationId: string) {
      await group().leaveConversation({ conversationId });
      gone(conversationId);
    },

    /** Closes it for everyone: its messages go with it. */
    async close(conversationId: string) {
      await group().closeGroup({ conversationId });
      gone(conversationId);
    },
  };
}
