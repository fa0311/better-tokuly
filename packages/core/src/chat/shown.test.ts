import { QueryClient } from "@tanstack/query-core";
import { chat, common, create, type MessageInitShape } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { identityOf } from "../identity";
import { account, look } from "../testing/person";
import { readConversation } from "./conversation-cache";
import { applyChatEvent, type ChatSync } from "./events";
import { chatKeys } from "./keys";
import { abilitiesOf, canWrite, isGroup, isOpen } from "./model";
import { MessagePager } from "./pager";
import { personaPerson, whoIs } from "./person";
import { isAnonymous, mentionNameOf, seesMembers, viewerIdIn, viewerIn } from "./shown";
import { mentionAt, tokenize, tokenizeMessage } from "./text";
import type { Timeline } from "./timeline";
import { mayShowOnce } from "./view-once";

const ACCOUNT = "account";
const ME = personaPerson("p-me");
const OTHER = personaPerson("p-other");
const who = whoIs({
  "p-me": look("c", "p-me", "のんびりギツネ"),
  "p-other": look("c", "p-other", "きらきらペンギン"),
});

function group(extra: MessageInitShape<typeof chat.ConversationSchema> = {}): chat.Conversation {
  return create(chat.ConversationSchema, {
    id: "c",
    kind: chat.ConversationKind.ANONYMOUS_GROUP,
    members: [ME, OTHER],
    memberCount: 4,
    lastSeq: 2n,
    viewer: {
      requestState: chat.RequestState.ACCEPTED,
      role: chat.MemberRole.MEMBER,
      readSeq: 2n,
      personaId: "p-me",
    },
    ...extra,
  } as MessageInitShape<typeof chat.ConversationSchema>);
}

const message = (id: string, seq: bigint, sender: typeof ME, readCount = 0) =>
  create(chat.MessageSchema, {
    id,
    conversationId: "c",
    seq,
    sender,
    readCount,
    kind: chat.MessageKind.TEXT,
    text: "こんにちは",
  });

const sync: ChatSync = {
  pager: new MessagePager(() => Promise.reject(new Error("offline"))),
  fetchConversation: () => Promise.resolve(),
  messagesExpired: () => {},
};

function holding(conversation: chat.Conversation, messages: chat.Message[]) {
  const queryClient = new QueryClient();
  queryClient.setQueryData(chatKeys.conversation("c"), conversation);
  queryClient.setQueryData<Timeline>(chatKeys.timeline("c"), {
    messages,
    olderCursor: "",
    hasOlder: false,
    newerCursor: "",
    hasNewer: false,
  });
  const held = () => queryClient.getQueryData<Timeline>(chatKeys.timeline("c"))!.messages;
  return { queryClient, held };
}

describe("who the viewer is", () => {
  it("is their persona in an anonymous group and their account elsewhere", () => {
    const mine = create(common.UserSummarySchema, { id: ACCOUNT, handle: "me" });
    const ordinary = group({ kind: chat.ConversationKind.GROUP, viewer: {} });
    expect(viewerIdIn(group(), ACCOUNT)).toBe("p-me");
    expect(who(viewerIn(group(), mine))?.displayName).toBe("のんびりギツネ");
    expect(viewerIdIn(ordinary, ACCOUNT)).toBe(ACCOUNT);
    expect(who(viewerIn(ordinary, mine))).toBe(mine);
    expect(viewerIdIn(undefined, ACCOUNT)).toBe(ACCOUNT);
    expect(isAnonymous(ordinary)).toBe(false);
    expect(isGroup(group())).toBe(true);
  });

  it("a persona has an emoji and no page", () => {
    const identity = identityOf({ user: who(group().members[1]) });
    expect(identity).toMatchObject({ name: "きらきらペンギン", handle: "" });
    expect(identity?.persona).toEqual({ emoji: "🦊", color: 3 });
  });
});

describe("what a group allows", () => {
  const context = (conversation: chat.Conversation) => ({
    myId: "p-me",
    role: conversation.viewer?.role,
    writable: canWrite(conversation),
    open: isOpen(conversation),
    accepted: true,
    editWindowSeconds: 900,
  });

  it("where only managers post, the others still react", () => {
    const quiet = group({ onlyManagersPost: true });
    expect(canWrite(quiet)).toBe(false);
    expect(abilitiesOf(message("m", 1n, OTHER), context(quiet))).toMatchObject({
      react: true,
      reply: false,
      pin: false,
    });
    const managed = group({ onlyManagersPost: true, viewer: { role: chat.MemberRole.ADMIN } });
    expect(canWrite(managed)).toBe(true);
  });

  it("the AI translates one's own message, not another persona's", () => {
    expect(abilitiesOf(message("m", 1n, OTHER), context(group())).translate).toBe(false);
    expect(abilitiesOf(message("m", 1n, ME), context(group())).translate).toBe(true);
  });

  it("only managers see hidden members; nothing opens once", () => {
    expect(seesMembers(group())).toBe(true);
    expect(seesMembers(group({ membersHidden: true }))).toBe(false);
    expect(
      seesMembers(group({ membersHidden: true, viewer: { role: chat.MemberRole.OWNER } })),
    ).toBe(true);
    expect(mayShowOnce(group(), "p-me", [{ kind: "image" }] as never)).toBe(false);
  });
});

describe("events of an anonymous group", () => {
  const event = (value: chat.ChatEvent["event"]) => value;

  it("counts one reader more on the viewer's messages it is about", () => {
    const { queryClient, held } = holding(group(), [
      message("a", 1n, ME, 1),
      message("b", 2n, OTHER),
      message("c", 3n, ME),
      message("d", 4n, ME),
      message("full", 3n, ME, 3),
    ]);
    applyChatEvent(
      queryClient,
      event({
        case: "readReceipt",
        value: create(chat.ReadReceiptChangedSchema, {
          conversationId: "c",
          fromSeq: 1n,
          readSeq: 3n,
        }),
      }),
      { myId: ACCOUNT },
      sync,
    );
    expect(held().map(({ readCount }) => readCount)).toEqual([1, 0, 1, 0, 3]);
  });

  it("knows the viewer's own message and reaction by the persona", () => {
    const { queryClient, held } = holding(group(), [message("a", 1n, OTHER)]);
    applyChatEvent(
      queryClient,
      event({
        case: "messageCreated",
        value: create(chat.MessageCreatedSchema, { message: message("mine", 3n, ME) }),
      }),
      { myId: ACCOUNT },
      sync,
    );
    expect(readConversation(queryClient, "c")?.viewer?.unreadCount ?? 0).toBe(0);
    applyChatEvent(
      queryClient,
      event({
        case: "reactionChanged",
        value: create(chat.ReactionChangedSchema, {
          conversationId: "c",
          messageId: "a",
          userId: "p-me",
          emoji: "👍",
          added: true,
          count: 1,
        }),
      }),
      { myId: ACCOUNT },
      sync,
    );
    expect(held()[0]?.reactions[0]).toMatchObject({ emoji: "👍", reactedByMe: true });
  });
});

describe("mentions of personas", () => {
  it("are marked by name, the longest first, right after Japanese text, never in an address", () => {
    expect(
      tokenize("ねえ@きらきらペンギン2さん", [], false, ["きらきらペンギン", "きらきらペンギン2"]),
    ).toEqual([
      { type: "text", text: "ねえ" },
      { type: "persona", text: "@きらきらペンギン2" },
      { type: "text", text: "さん" },
    ]);
    expect(tokenize("a@Bob", [], false, ["Bob"])).toEqual([{ type: "text", text: "a@Bob" }]);
    expect(tokenize("@a.b @axb", [], false, ["a.b"])[1]).toEqual({ type: "text", text: " @axb" });
  });

  it("come as personas or accounts from the message", () => {
    const read = (user: chat.Person) =>
      tokenizeMessage(
        create(chat.MessageSchema, { text: "@Bob", mentions: [{ handle: "Bob", user }] }),
        whoIs({ p: look("c", "p", "Bob"), gone: { ...look("c", "gone", ""), deleted: true } }),
      )[0]?.type;
    expect(read(personaPerson("p"))).toBe("persona");
    expect(read(account("u", "Bob"))).toBe("mention");
    expect(read(account("u", "", { deleted: true }))).toBe("text");
    // Another may go by the name by now.
    expect(read(personaPerson("gone"))).toBe("text");
  });

  it("are typed by name", () => {
    expect(mentionAt("ねえ@きら", 5, true)).toEqual({ query: "きら", start: 2 });
    expect(mentionAt("@きら ね", 5, true)).toBeNull();
    expect(mentionAt("a@b", 3, true)).toBeNull();
    expect(mentionAt("ねえ", 2, true)).toBeNull();
    expect(mentionNameOf(who(OTHER)!)).toBe("きらきらペンギン");
  });
});
