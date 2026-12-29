import { QueryClient } from "@tanstack/query-core";
import { chat, create, spaces } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { chatKeys } from "../chat";
import { hangoutCalls } from "./hangout-calls";
import { spacesKeys } from "./keys";

const invitation = (conversationId: string) =>
  create(chat.GroupInvitationSchema, { conversationId });

describe("what is done to a hangout", () => {
  const conversation = create(chat.ConversationSchema, {
    id: "g1",
    kind: chat.ConversationKind.GROUP,
    viewer: { role: chat.MemberRole.MEMBER },
  });

  it("makes a group that asks, with links for friends, which its owner may close", async () => {
    const createGroup = vi.fn(async () => ({ conversation }));
    const calls = hangoutCalls(new QueryClient(), { group: () => ({ createGroup }) } as never);
    const settings = { name: "いつメン", emoji: "🛋️", membersCanInvite: true };
    expect((await calls.make(settings, ["mio"]))?.id).toBe("g1");
    expect(createGroup).toHaveBeenCalledWith({
      ...settings,
      memberIds: ["mio"],
      asksFirst: true,
      linksForFriends: true,
      ownerCanClose: true,
    });
  });

  it("an invitation that was answered waits no more, and a room declined is not looked at", async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(chatKeys.invitations, [invitation("g1"), invitation("g2")]);
    queryClient.setQueryData(
      spacesKeys.groupRoom("g1"),
      create(spaces.GroupRoomSchema, { groupId: "g1" }),
    );
    const invites = () => ({ respondToGroupInvitation: async () => ({}) });
    await hangoutCalls(queryClient, { invites } as never).answer("g1", false);
    expect(queryClient.getQueryData(chatKeys.invitations)).toMatchObject([
      { conversationId: "g2" },
    ]);
    expect(queryClient.getQueryData(spacesKeys.groupRoom("g1"))).toBeNull();
  });

  it("counts whoever is asked and whoever is in at once", async () => {
    const addMembers = async () => ({ added: [{}], invitedCount: 2 });
    const calls = hangoutCalls(new QueryClient(), { group: () => ({ addMembers }) } as never);
    expect(await calls.ask("g1", ["a", "b", "c"])).toBe(3);
  });
});
