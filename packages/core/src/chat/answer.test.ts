import { QueryClient } from "@tanstack/query-core";
import { chat, create, fromDate } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { account } from "../testing/person";
import { applyChatEvent, type ChatSync } from "./events";
import { chatKeys } from "./keys";
import { readTimeline, storeAnswer } from "./message-cache";
import { abilitiesOf } from "./model";
import { MessagePager } from "./pager";
import { timelineOf, withCreated, withNewer } from "./timeline";

/** An answer of Tokuly Bot while it grows: a copy that comes late never shortens it or opens it again. */

const { WRITING, STOPPED, UNSPECIFIED: WHOLE } = chat.AnswerState;

const answer = (text: string, answerState: chat.AnswerState, answerRevision = 0, more = {}) =>
  create(chat.MessageSchema, {
    id: "a",
    conversationId: "c",
    seq: 1n,
    kind: chat.MessageKind.TEXT,
    sender: account("bot", "Tokuly Bot", { bot: true }),
    createdAt: fromDate(new Date(2026, 11, 25)),
    text,
    answerState,
    answerRevision,
    ...more,
  });

const page = (message: chat.Message) => ({
  messages: [message],
  olderCursor: "",
  hasOlder: false,
  newerCursor: "",
  hasNewer: false,
});

function holding(message: chat.Message) {
  const queryClient = new QueryClient();
  queryClient.setQueryData(chatKeys.timeline("c"), timelineOf(page(message)));
  queryClient.setQueryData(
    chatKeys.conversation("c"),
    create(chat.ConversationSchema, { id: "c", lastSeq: 1n, lastMessage: message }),
  );
  const sync: ChatSync = {
    pager: new MessagePager(() => Promise.reject(new Error("nothing is read here"))),
    fetchConversation: () => Promise.resolve(),
    messagesExpired: () => {},
  };
  const push = (event: chat.ChatEvent["event"]) =>
    applyChatEvent(queryClient, event, { myId: "me" }, sync);
  return {
    queryClient,
    grew: (text: string, revision: number) =>
      push({
        case: "answerGrew",
        value: create(chat.AnswerGrewSchema, {
          conversationId: "c",
          messageId: "a",
          text,
          revision,
        }),
      }),
    updated: (changed: chat.Message, reason: chat.MessageUpdateReason) =>
      push({
        case: "messageUpdated",
        value: create(chat.MessageUpdatedSchema, { message: changed, reason }),
      }),
    /** What the conversation and its row in the list say. */
    shown: () => {
      const inWindow = readTimeline(queryClient, "c")?.messages[0];
      const preview = queryClient.getQueryData<chat.Conversation>(
        chatKeys.conversation("c"),
      )?.lastMessage;
      expect(preview?.text).toBe(inWindow?.text);
      expect(preview?.answerState).toBe(inWindow?.answerState);
      return [inWindow?.text, inWindow?.answerState];
    },
  };
}

describe("an answer being written", () => {
  it("grows, and what comes late does not shorten it", () => {
    const { grew, shown } = holding(answer("や", WRITING, 1));
    grew("やっほ", 3);
    grew("やっ", 2);
    expect(shown()).toEqual(["やっほ", WRITING]);
  });

  it("is over once, whatever arrives after the end", () => {
    const { grew, updated, shown, queryClient } = holding(answer("や", WRITING, 1));
    updated(answer("やっ", STOPPED), chat.MessageUpdateReason.ANSWERED);
    grew("やっほー", 9);
    updated(answer("や", WRITING, 1, { pinned: true }), chat.MessageUpdateReason.PINNED);
    expect(shown()).toEqual(["やっ", STOPPED]);
    expect(readTimeline(queryClient, "c")?.messages[0]?.pinned).toBe(true);
  });

  it("keeps its words when somebody pins it meanwhile", () => {
    const { grew, updated, shown } = holding(answer("や", WRITING, 1));
    grew("やっほ", 3);
    updated(answer("やっ", WRITING, 2, { pinned: true }), chat.MessageUpdateReason.PINNED);
    expect(shown()).toEqual(["やっほ", WRITING]);
    updated(answer("やっほー", WHOLE), chat.MessageUpdateReason.ANSWERED);
    expect(shown()).toEqual(["やっほー", WHOLE]);
  });

  it("stays unsent", () => {
    const { grew, updated, shown } = holding(answer("や", WRITING, 1));
    updated(answer("", WHOLE, 0, { deleted: true }), chat.MessageUpdateReason.DELETED);
    grew("やっほ", 3);
    updated(answer("や", WRITING, 1), chat.MessageUpdateReason.PINNED);
    expect(shown()).toEqual(["", WHOLE]);
  });

  it("does not go back with a page or an answer read before", async () => {
    const later = timelineOf(page(answer("やっほ", WRITING, 3)));
    const earlier = answer("や", WRITING, 1);
    expect(withNewer(later, page(earlier)).messages[0]?.text).toBe("やっほ");
    expect(withCreated(later, earlier).messages[0]?.text).toBe("やっほ");

    const { grew, shown, queryClient } = holding(answer("や", WRITING, 1));
    await storeAnswer(queryClient, "c", async () => {
      grew("やっほ", 3);
      return { message: answer("やっ", STOPPED) };
    });
    expect(shown()).toEqual(["やっ", STOPPED]);
  });

  it("is not passed on or translated before it is whole", () => {
    const can = (message: chat.Message) =>
      abilitiesOf(message, {
        myId: "me",
        role: undefined,
        writable: true,
        open: true,
        accepted: true,
        editWindowSeconds: 0,
      });
    expect(can(answer("や", WRITING, 1))).toMatchObject({ forward: false, translate: false });
    expect(can(answer("や", STOPPED))).toMatchObject({ forward: true, translate: true });
  });
});
