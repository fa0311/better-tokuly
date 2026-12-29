import { chat, create, groupInvites, spaces } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { accountPerson } from "../chat";
import { hangoutOf, hangoutStanding } from "./hangout";

const { OWNER, ADMIN, MEMBER } = chat.MemberRole;
const user = (id: string) => ({ $typeName: "tokuly.common.v1.UserSummary", id }) as never;
const roles = { owner: OWNER, admin: ADMIN, mio: MEMBER, ren: MEMBER };

const seenBy = (
  me: keyof typeof roles,
  group: Partial<Pick<chat.Conversation, "ownerCanClose" | "membersCanInvite">> = {},
) =>
  hangoutOf(
    {
      group: create(chat.ConversationSchema, {
        id: "g1",
        kind: chat.ConversationKind.GROUP,
        name: "いつメン",
        memberCount: 4,
        viewer: { role: roles[me] },
        ...group,
      }),
      members: Object.entries(roles).map(([id, role]) =>
        create(chat.MemberSchema, { user: accountPerson(user(id)), role }),
      ),
      asked: [
        create(groupInvites.InvitedToGroupSchema, { user: user("aoi"), invitedBy: user("mio") }),
      ],
      room: create(spaces.GroupRoomSchema, {
        groupId: "g1",
        inside: [{ user: user("ren") }, { user: user("admin") }],
      }),
    },
    me,
  );

describe("a hangout: the room of a group with the group around it", () => {
  it("is led by those inside, in the order they came", () => {
    const { members, insideCount } = seenBy("mio");
    expect(members.map((person) => person.user.id)).toEqual(["ren", "admin", "owner", "mio"]);
    expect(insideCount).toBe(2);
  });

  it("lets each do what the group lets them", () => {
    const may = (
      me: keyof typeof roles,
      group?: Partial<Pick<chat.Conversation, "ownerCanClose" | "membersCanInvite">>,
    ) => {
      const { members, asked, viewer } = seenBy(me, group);
      return {
        remove: members.flatMap((person) => (person.removable ? [person.user.id] : [])).sort(),
        withdraw: asked.some(({ withdrawable }) => withdrawable),
        invite: viewer.canInvite,
        close: viewer.canClose,
      };
    };
    expect(may("owner", { ownerCanClose: true })).toEqual({
      remove: ["admin", "mio", "ren"],
      withdraw: true,
      invite: true,
      close: true,
    });
    expect(may("owner").close).toBe(false);
    expect(may("admin", { ownerCanClose: true })).toEqual({
      remove: ["mio", "ren"],
      withdraw: true,
      invite: true,
      close: false,
    });
    // Whoever asked takes it back, also where only those who run the group invite now.
    expect(may("mio")).toEqual({ remove: [], withdraw: true, invite: false, close: false });
    expect(may("ren", { membersCanInvite: true })).toMatchObject({ withdraw: false, invite: true });
  });
});

describe("whether the viewer is in the group of a room", () => {
  const room = create(spaces.GroupRoomSchema, { groupId: "g1" });
  const invitation = create(chat.GroupInvitationSchema, { conversationId: "g1" });

  it("is not said before both are read, and asked is not in", () => {
    expect(hangoutStanding("g1", undefined, [])).toEqual({ member: false, invitation: undefined });
    expect(hangoutStanding("g1", room, undefined).member).toBe(false);
    expect(hangoutStanding("g1", room, [])).toEqual({ member: true, invitation: undefined });
    expect(hangoutStanding("g1", room, [invitation])).toEqual({ member: false, invitation });
    expect(hangoutStanding("g2", room, [invitation]).member).toBe(true);
  });
});
