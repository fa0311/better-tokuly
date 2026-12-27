import { type Api, chat, common, create } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { accountPerson } from "../chat/person";
import { namesInLine, startPeople } from "./people";

const user = (id: string, deleted = false) => create(common.UserSummarySchema, { id, deleted });
const member = (id: string, deleted?: boolean) => ({ user: accountPerson(user(id, deleted)) });
const asked: unknown[] = [];
/** A server whose lists come a page at a time. */
const api = () =>
  ({
    service: () => ({
      listMembers: async (request: { conversationId?: string; page: { cursor?: string } }) => {
        asked.push(request);
        if (!request.conversationId) return { members: [{ user: user("f1") }] };
        return request.page.cursor
          ? { members: [member("x1"), member("gone", true)] }
          : {
              members: [member("me"), member("f1")],
              page: { nextCursor: "2" },
            };
      },
      getConversation: async ({ conversationId }: { conversationId: string }) => ({
        conversation: {
          kind:
            conversationId === "s1"
              ? chat.ConversationKind.SECRET_GROUP
              : chat.ConversationKind.GROUP,
        },
      }),
      listFriends: async () => ({ friends: [{ user: user("f1") }, { user: user("f2") }] }),
      getCommunity: async () => ({ community: { id: "c1" } }),
    }),
  }) as unknown as Api;
const ids = (users: common.UserSummary[]) => users.map(({ id }) => id);

describe("whom a plan started from a group or a community asks", () => {
  it("fills in a group's friends and names the others, over every page, without the viewer", async () => {
    const { friends, others } = await startPeople(api, { group: "g1" }, "me").queryFn();
    expect(ids(friends)).toEqual(["f1"]);
    expect(ids(others)).toEqual(["x1"]);
  });

  it("offers to tell the group, but no secret one: the server would read the link", async () => {
    const tells = async (group: string) =>
      (await startPeople(api, { group }, "me").queryFn()).tellsGroup;
    expect(await tells("g1")).toBe(true);
    expect(await tells("s1")).toBe(false);
  });

  it("asks a community for the friends in it only", async () => {
    const { friends, others } = await startPeople(api, { community: "neko" }, "me").queryFn();
    expect(ids(friends)).toEqual(["f1"]);
    expect(others).toEqual([]);
    expect(asked.at(-1)).toMatchObject({ communityId: "c1", friendsOnly: true });
  });

  it("is off for a plan started from neither", () => {
    expect(startPeople(api, {}, "me").enabled).toBe(false);
  });

  it("names the first few and counts the rest", () => {
    const words = { between: "、", more: (count: number) => `ほか${count}人` };
    expect(namesInLine(["あ", "い"], words)).toBe("あ、い");
    expect(namesInLine(["1", "2", "3", "4", "5", "6", "7"], words)).toBe("1、2、3、4、5、ほか2人");
  });
});
