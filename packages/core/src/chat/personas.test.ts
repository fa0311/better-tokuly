import { QueryClient, QueryObserver } from "@tanstack/query-core";
import { chat, create } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { look } from "../testing/person";
import { applyChatEvent, type ChatSync, resynchronize } from "./events";
import { chatKeys } from "./keys";
import { readTimeline, writeTimeline } from "./message-cache";
import { MessagePager } from "./pager";
import { personaPerson } from "./person";
import { keepAnswered, type Personas, personasQuery } from "./personas";
import { whoIn } from "./shown";
import { timelineOf, withOlder } from "./timeline";

/** One persona, whose name changes while the client holds messages of theirs. */
const OLD = look("c", "p", "ペンギン", 7);
const NEW = look("c", "p", "ネコ", 8);

const message = (seq: number) =>
  create(chat.MessageSchema, {
    id: `m${seq}`,
    conversationId: "c",
    seq: BigInt(seq),
    sender: personaPerson("p"),
    kind: chat.MessageKind.TEXT,
  });

const page = (seqs: number[], ...personas: chat.Persona[]) =>
  create(chat.ListMessagesResponseSchema, { messages: seqs.map(message), personas });

/** Who wrote each message held, as the screen names them. */
function names(queryClient: QueryClient) {
  const who = whoIn(queryClient, "c");
  return readTimeline(queryClient, "c")?.messages.map(({ sender }) => who(sender)?.displayName);
}

/** A client whose requests `answer` answers, one after another. */
function client(answer: (ids: string[]) => Promise<chat.Persona[]> = async () => []) {
  const queryClient = new QueryClient();
  const getPersonas = vi.fn(async ({ personaIds = [] }: { personaIds?: string[] }) => {
    const answered = create(chat.GetPersonasResponseSchema, { personas: await answer(personaIds) });
    keepAnswered(queryClient, answered);
    return answered;
  });
  const query = personasQuery(() => ({ getPersonas }) as never, "c");
  const read = page([3, 4], OLD);
  keepAnswered(queryClient, read);
  queryClient.setQueryData(chatKeys.timeline("c"), timelineOf(read));
  return { queryClient, getPersonas, query };
}

const sync: ChatSync = {
  pager: new MessagePager(() => Promise.reject(new Error("offline"))),
  fetchConversation: () => Promise.resolve(),
  messagesExpired: () => {},
};
const apply = (queryClient: QueryClient, event: chat.ChatEvent["event"]) =>
  applyChatEvent(queryClient, event, { myId: "me" }, sync);
const changed = (persona: chat.Persona) =>
  ({
    case: "personaChanged",
    value: create(chat.PersonaChangedSchema, { persona }),
  }) as const;

describe("a persona's look", () => {
  it("is one on every row, whenever each was loaded, and touches none of them", () => {
    const { queryClient } = client();
    const before = readTimeline(queryClient, "c");
    apply(queryClient, changed(NEW));
    expect(readTimeline(queryClient, "c")).toBe(before);
    // A page that was read before the change, and arrives after it.
    const older = page([1, 2], OLD);
    keepAnswered(queryClient, older);
    writeTimeline(queryClient, "c", (held) => withOlder(held, older));
    expect(names(queryClient)).toEqual(["ネコ", "ネコ", "ネコ", "ネコ"]);
  });

  it("is not set back by a late answer to a send, nor by an older event", () => {
    const { queryClient } = client();
    apply(queryClient, changed(NEW));
    keepAnswered(
      queryClient,
      create(chat.SendMessageResponseSchema, { message: message(5), personas: [OLD] }),
    );
    apply(queryClient, changed(OLD));
    apply(queryClient, {
      case: "messageCreated",
      value: create(chat.MessageCreatedSchema, { message: message(5), personas: [OLD] }),
    });
    expect(new Set(names(queryClient))).toEqual(new Set(["ネコ"]));
  });

  it("is learnt from any message, also where the event of the change was missed", () => {
    const { queryClient } = client();
    apply(queryClient, {
      case: "typing",
      value: create(chat.TypingChangedSchema, {
        conversationId: "c",
        userId: "p",
        personas: [NEW],
      }),
    });
    expect(names(queryClient)).toEqual(["ネコ", "ネコ"]);
  });

  it("is asked for again after a reconnect, for all that are held, and no sooner", async () => {
    const { queryClient, getPersonas, query } = client(async () => [NEW]);
    const stop = new QueryObserver(queryClient, query).subscribe(() => {});
    expect(getPersonas).not.toHaveBeenCalled();
    resynchronize(queryClient, sync);
    await vi.waitFor(() => expect(names(queryClient)).toEqual(["ネコ", "ネコ"]));
    expect(getPersonas).toHaveBeenCalledTimes(1);
    expect(getPersonas.mock.calls[0]?.[0]).toMatchObject({ personaIds: ["p"] });
    stop();
  });

  it("that comes while they are asked for stays, and so does one the server names no more", async () => {
    let answer: (personas: chat.Persona[]) => void = () => {};
    const asked = new Promise<chat.Persona[]>((resolve) => (answer = resolve));
    const { queryClient, query } = client(() => asked);
    keepAnswered(queryClient, page([], look("c", "left", "カメ")));
    const read = queryClient.fetchQuery({
      queryKey: query.queryKey,
      queryFn: query.queryFn,
      persister: query.persister,
      staleTime: 0,
    });
    apply(queryClient, changed(NEW));
    keepAnswered(queryClient, page([], look("c", "joined", "リス")));
    answer([OLD]);
    const held: Personas = await read;
    expect(Object.values(held).map(({ name }) => name)).toEqual(["ネコ", "カメ", "リス"]);
  });

  it("is asked for in parts the server takes", async () => {
    const { queryClient, getPersonas, query } = client();
    const crowd = Array.from({ length: 450 }, (_, n) => look("c", `p${n}`, `n${n}`));
    keepAnswered(queryClient, page([], ...crowd));
    await queryClient.fetchQuery({
      queryKey: query.queryKey,
      queryFn: query.queryFn,
      persister: query.persister,
      staleTime: 0,
    });
    expect(getPersonas.mock.calls.map(([{ personaIds }]) => personaIds?.length)).toEqual([
      200, 200, 51,
    ]);
  });

  it("is of its own conversation, and goes with it", () => {
    const { queryClient } = client();
    keepAnswered(queryClient, page([], look("other", "q", "カメ")));
    expect(whoIn(queryClient, "c")(personaPerson("q"))).toBeUndefined();
    expect(whoIn(queryClient, "other")(personaPerson("q"))?.displayName).toBe("カメ");
    apply(queryClient, {
      case: "conversationRemoved",
      value: create(chat.ConversationRemovedSchema, { conversationId: "c" }),
    });
    expect(queryClient.getQueryData(chatKeys.personas("c"))).toBeUndefined();
  });
});
