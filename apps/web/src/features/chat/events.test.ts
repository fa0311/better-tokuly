import { QueryClient } from "@tanstack/react-query";
import {
  Code,
  ConnectError,
  chat,
  common,
  create,
  fromDate,
  type MessageInitShape,
} from "@tokuly/api";
import { accountPerson, type Timeline } from "@tokuly/core/chat";
import { draftKey } from "@tokuly/core/drafts";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadDraft, saveDraft } from "#/lib/drafts";
import { useSessionStore } from "#/stores/session";
import * as chatApi from "./api";
import { chatKeys } from "./api";
import { type ListPage, readConversation } from "./conversations";
import { applyChatEvent, resynchronize } from "./events";
import { useLive } from "./live";
import { make } from "./test-support";

const ME = "me";
const user = (id: string) => create(common.UserSummarySchema, { id, handle: id, displayName: id });
const person = (id: string) => accountPerson(user(id));

/** Someone is signed in, in a browser that keeps drafts. */
function signedInWithStorage(): void {
  const values = new Map<string, string>();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => void values.set(key, value),
      removeItem: (key: string) => void values.delete(key),
    },
  });
  useSessionStore.setState({ state: { status: "signedIn", me: { user: user(ME) } } as never });
}

function conversation(
  id: string,
  viewer: MessageInitShape<typeof chat.ViewerStateSchema> = {},
  extra: MessageInitShape<typeof chat.ConversationSchema> = {},
): chat.Conversation {
  return make(
    chat.ConversationSchema,
    {
      id,
      kind: chat.ConversationKind.DIRECT,
      members: [person(ME), person("aoi")],
      lastSeq: 2n,
      lastActivityAt: fromDate(new Date(2026, 10, 3, 10)),
      viewer: make(
        chat.ViewerStateSchema,
        { requestState: chat.RequestState.ACCEPTED, readSeq: 2n },
        viewer,
      ),
    },
    extra,
  );
}

function message(
  seq: number,
  sender: string,
  extra: MessageInitShape<typeof chat.MessageSchema> = {},
): chat.Message {
  return make(
    chat.MessageSchema,
    {
      id: `m${seq}`,
      conversationId: "c1",
      seq: BigInt(seq),
      sender: person(sender),
      kind: chat.MessageKind.TEXT,
      text: `text ${seq}`,
      createdAt: fromDate(new Date(2026, 10, 3, 10, seq)),
    },
    extra,
  );
}

/** A client holding an inbox with the given conversations and a timeline of "c1" at the live end. */
function client(conversations: chat.Conversation[]): QueryClient {
  const queryClient = new QueryClient();
  queryClient.setQueryData(chatKeys.list("inbox"), {
    pages: [{ conversations, nextCursor: "" } satisfies ListPage],
    pageParams: [""],
  });
  queryClient.setQueryData<Timeline>(chatKeys.timeline("c1"), {
    messages: [message(1, "aoi"), message(2, ME)],
    olderCursor: "",
    hasOlder: false,
    newerCursor: "",
    hasNewer: false,
  });
  return queryClient;
}

const context = { myId: ME };

beforeEach(() => useLive.getState().reset());

describe("chat events", () => {
  it("replaces an edited or deleted message, also in the list preview", () => {
    const queryClient = client([conversation("c1", {}, { lastMessage: message(2, ME) })]);
    const event: chat.ChatEvent["event"] = {
      case: "messageUpdated",
      value: create(chat.MessageUpdatedSchema, {
        message: message(2, ME, { text: "", deleted: true }),
        reason: chat.MessageUpdateReason.DELETED,
      }),
    };
    applyChatEvent(queryClient, event, context);
    expect(queryClient.getQueryData<Timeline>(chatKeys.timeline("c1"))?.messages[1]?.deleted).toBe(
      true,
    );
    expect(readConversation(queryClient, "c1")?.lastMessage?.deleted).toBe(true);
  });

  it("tracks reactions, telling the viewer's own apart", () => {
    const queryClient = client([conversation("c1")]);
    const change = (userId: string, added: boolean, count: number): chat.ChatEvent["event"] => ({
      case: "reactionChanged",
      value: create(chat.ReactionChangedSchema, {
        conversationId: "c1",
        messageId: "m1",
        emoji: "❤️",
        userId,
        added,
        count,
      }),
    });
    applyChatEvent(queryClient, change("aoi", true, 1), context);
    applyChatEvent(queryClient, change(ME, true, 2), context);
    const reactions = () =>
      queryClient
        .getQueryData<Timeline>(chatKeys.timeline("c1"))
        ?.messages[0]?.reactions.map((reaction) => [reaction.count, reaction.reactedByMe]);
    expect(reactions()).toEqual([[2, true]]);
    applyChatEvent(queryClient, change("aoi", false, 1), context);
    expect(reactions()).toEqual([[1, true]]);
  });

  it("moves read cursors forward only", () => {
    const queryClient = client([conversation("c1")]);
    const read = (userId: string, readSeq: bigint): chat.ChatEvent["event"] => ({
      case: "readReceipt",
      value: create(chat.ReadReceiptChangedSchema, { conversationId: "c1", userId, readSeq }),
    });
    applyChatEvent(queryClient, read("aoi", 2n), context);
    applyChatEvent(queryClient, read("aoi", 1n), context);
    expect(useLive.getState().cursors.c1?.aoi?.readSeq).toBe(2n);
  });

  it("keeps the viewer's own state when only the shared part of a conversation changed", () => {
    const queryClient = client([
      conversation(
        "c1",
        { unreadCount: 3, pinned: true },
        { kind: chat.ConversationKind.GROUP, name: "old", lastMessage: message(2, ME) },
      ),
    ]);
    const renamed = create(chat.ConversationSchema, {
      id: "c1",
      kind: chat.ConversationKind.GROUP,
      name: "new",
      lastSeq: 2n,
      lastActivityAt: fromDate(new Date(2026, 10, 3, 10)),
    });
    applyChatEvent(
      queryClient,
      {
        case: "conversationUpdated",
        value: create(chat.ConversationUpdatedSchema, { conversation: renamed }),
      },
      context,
    );
    const held = readConversation(queryClient, "c1");
    expect(held?.name).toBe("new");
    expect(held?.viewer).toMatchObject({ unreadCount: 3, pinned: true });
    expect(held?.lastMessage?.id).toBe("m2");
  });

  it("forgets a conversation that left the viewer's lists", () => {
    const queryClient = client([conversation("c1"), conversation("c2")]);
    applyChatEvent(
      queryClient,
      {
        case: "conversationRemoved",
        value: create(chat.ConversationRemovedSchema, {
          conversationId: "c1",
          reason: chat.ConversationRemovalReason.LEFT,
        }),
      },
      context,
    );
    expect(readConversation(queryClient, "c1")).toBeUndefined();
    expect(readConversation(queryClient, "c2")).toBeDefined();
    expect(queryClient.getQueryData(chatKeys.timeline("c1"))).toBeUndefined();
  });

  it("takes the drafts of a talk along when it is over, not when it is only hidden", async () => {
    signedInWithStorage();
    const { LEFT, REMOVED, CLOSED, HIDDEN } = chat.ConversationRemovalReason;
    for (const [reason, kept] of [
      [LEFT, ""],
      [REMOVED, ""],
      [CLOSED, ""],
      [HIDDEN, "とちゅう"],
    ] as const) {
      saveDraft(ME, draftKey.talk("c1", false), "とちゅう");
      const value = create(chat.ConversationRemovedSchema, { conversationId: "c1", reason });
      applyChatEvent(client([conversation("c1")]), { case: "conversationRemoved", value }, context);
      // Its code comes when a talk goes: by then it has been asked for.
      await import("#/lib/drafts-over");
      await vi.waitFor(() => expect(loadDraft(ME, draftKey.talk("c1", false))).toBe(kept));
    }
    vi.unstubAllGlobals();
  });

  it("takes them along when the talk ended while this page was away", async () => {
    signedInWithStorage();
    vi.spyOn(chatApi, "conversationClient").mockReturnValue({
      getConversation: () =>
        Promise.reject(
          new ConnectError("no", Code.NotFound, { "x-tokuly-error": "CONVERSATION_NOT_FOUND" }),
        ),
    } as never);
    const gone = draftKey.talk("gone", false);
    saveDraft(ME, gone, "とちゅう");
    resynchronize(client([]), ME);
    await vi.waitFor(() => expect(loadDraft(ME, gone)).toBe(""));
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("shows who is typing and who is here", () => {
    const queryClient = client([conversation("c1")]);
    applyChatEvent(
      queryClient,
      {
        case: "typing",
        value: create(chat.TypingChangedSchema, {
          conversationId: "c1",
          userId: "aoi",
          typing: true,
        }),
      },
      context,
    );
    expect(Object.keys(useLive.getState().typing.c1 ?? {})).toEqual(["aoi"]);
    applyChatEvent(
      queryClient,
      {
        case: "typing",
        value: create(chat.TypingChangedSchema, {
          conversationId: "c1",
          userId: "aoi",
          typing: false,
        }),
      },
      context,
    );
    expect(useLive.getState().typing.c1).toEqual({});
    applyChatEvent(
      queryClient,
      {
        case: "presence",
        value: create(chat.PresenceChangedSchema, {
          conversationId: "c1",
          presentUserIds: ["aoi", ME],
        }),
      },
      context,
    );
    expect(useLive.getState().present.c1).toEqual(["aoi", ME]);
  });

  it("follows a call from ringing to its end, and never brings an ended call back", () => {
    const queryClient = client([conversation("c1")]);
    const call = (state: chat.CallState): chat.ChatEvent["event"] => ({
      case: "call",
      value: create(chat.CallChangedSchema, {
        call: {
          id: "call1",
          conversationId: "c1",
          state,
          startedBy: user("aoi"),
          participants: [{ user: user(ME), state: chat.CallParticipantState.RINGING }],
        },
      }),
    });
    applyChatEvent(queryClient, call(chat.CallState.RINGING), context);
    expect(useLive.getState().calls.call1?.state).toBe(chat.CallState.RINGING);
    expect(readConversation(queryClient, "c1")?.activeCallId).toBe("call1");

    applyChatEvent(queryClient, call(chat.CallState.ENDED), context);
    expect(useLive.getState().calls.call1).toBeUndefined();
    expect(readConversation(queryClient, "c1")?.activeCallId).toBe("");

    // A late "ringing" (an answer that was on its way) must not ring again.
    applyChatEvent(queryClient, call(chat.CallState.RINGING), context);
    expect(useLive.getState().calls.call1).toBeUndefined();
  });
});

describe("live state", () => {
  it("does not let an older answer undo a newer event", () => {
    const live = useLive.getState();
    const request = create(chat.PovRequestSchema, {
      id: "p1",
      conversationId: "c1",
      state: chat.PovState.OPEN,
    });
    // The event arrives now; the answer to a question asked a second earlier knows nothing of it.
    live.setOpenPov("c1", request);
    live.setOpenPov("c1", undefined, Date.now() - 1000);
    expect(useLive.getState().openPov.c1?.id).toBe("p1");
    live.setPresent("c1", ["aoi"]);
    live.setPresent("c1", [], Date.now() - 1000);
    expect(useLive.getState().present.c1).toEqual(["aoi"]);
    // A newer one still wins.
    live.setOpenPov("c1", { ...request, state: chat.PovState.DECLINED });
    expect(useLive.getState().openPov.c1).toBeUndefined();
  });
});
