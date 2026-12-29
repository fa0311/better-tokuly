import { QueryClient } from "@tanstack/query-core";
import { chat, create, spaces } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { chatKeys } from "../chat";
import { createGroupRequest, newGroupDraft } from "../chat/group-form";
import { groupCalls } from "./group-calls";
import { spacesKeys } from "./keys";

const conversation = create(chat.ConversationSchema, {
  id: "g1",
  kind: chat.ConversationKind.GROUP,
  viewer: { role: chat.MemberRole.OWNER },
});
const withRoom = () => {
  const queryClient = new QueryClient();
  queryClient.setQueryData(chatKeys.conversation("g1"), conversation);
  queryClient.setQueryData(
    spacesKeys.groupRoom("g1"),
    create(spaces.GroupRoomSchema, { groupId: "g1" }),
  );
  return queryClient;
};

describe("what is done to a group that its room hears of", () => {
  it("makes it, and its room joins the others", async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(spacesKeys.groupRooms, { pages: [], pageParams: [] });
    const createGroup = vi.fn(async () => ({ conversation }));
    const request = createGroupRequest({ ...newGroupDraft(true), name: "いつメン" });
    await groupCalls(queryClient, { group: () => ({ createGroup }) } as never).make(request);
    expect(createGroup).toHaveBeenCalledWith(request);
    expect(queryClient.getQueryState(spacesKeys.groupRooms)?.isInvalidated).toBe(true);
  });

  it("an invitation that was answered waits no more, and a room declined is not looked at", async () => {
    const queryClient = withRoom();
    queryClient.setQueryData(
      chatKeys.invitations,
      ["g1", "g2"].map((conversationId) => create(chat.GroupInvitationSchema, { conversationId })),
    );
    const invites = () => ({ respondToGroupInvitation: async () => ({}) });
    await groupCalls(queryClient, { invites } as never).answer("g1", false);
    expect(queryClient.getQueryData(chatKeys.invitations)).toMatchObject([
      { conversationId: "g2" },
    ]);
    expect(queryClient.getQueryData(spacesKeys.groupRoom("g1"))).toBeNull();
  });

  it.each(["leave", "close"] as const)(
    "%s: neither the talk nor the room is there",
    async (way) => {
      const queryClient = withRoom();
      const group = () => ({
        leaveConversation: async () => ({}),
        closeGroup: async () => ({}),
      });
      await groupCalls(queryClient, { group } as never)[way]("g1");
      expect(queryClient.getQueryData(spacesKeys.groupRoom("g1"))).toBeNull();
      expect(queryClient.getQueryData(chatKeys.conversation("g1")) ?? null).toBeNull();
    },
  );
});
