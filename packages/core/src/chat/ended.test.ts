import { QueryClient } from "@tanstack/query-core";
import { Code, ConnectError, chat, create } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { draftKey } from "../drafts";
import { dropEndedTalks } from "./ended";
import { chatKeys } from "./keys";

const noSuchTalk = () =>
  new ConnectError("no", Code.NotFound, { "x-tokuly-error": "CONVERSATION_NOT_FOUND" });
const lost = () => new ConnectError("the connection went", Code.Unavailable);

/** The lists hold `listed`; the server answers for the rest as `answers` says. */
async function dropped(
  keys: string[],
  answers: Record<string, (() => Error) | undefined>,
  { listed = [] as string[], stale = false, current = (): boolean => true } = {},
) {
  const queryClient = new QueryClient();
  const conversations = listed.map((id) => create(chat.ConversationSchema, { id }));
  const key = chatKeys.list("inbox");
  queryClient.setQueryData(key, {
    pages: [{ conversations, nextCursor: "" }],
    pageParams: [""],
  });
  if (stale) await queryClient.invalidateQueries({ queryKey: key });
  const getConversation = vi.fn(async ({ conversationId }: { conversationId: string }) => {
    const refusal = answers[conversationId]?.();
    if (refusal) throw refusal;
    return {};
  });
  const drop = vi.fn();
  await dropEndedTalks(queryClient, () => ({ getConversation }) as never, { keys, current, drop });
  return {
    dropped: drop.mock.calls.map(([id]) => id),
    asked: getConversation.mock.calls.map(([{ conversationId }]) => conversationId),
  };
}

const talk = (id: string) => draftKey.talk(id, false);

describe("the drafts of talks that ended while the client was away", () => {
  it("go, and those of a talk that is only out of the lists stay", async () => {
    const keys = [
      talk("ended"),
      draftKey.message({ id: "m", conversationId: "ended" }, false),
      draftKey.talk("ended-secret", true),
      talk("hidden"),
      talk("listed"),
      draftKey.thread("t"),
    ];
    expect(
      await dropped(
        keys,
        { ended: noSuchTalk, "ended-secret": noSuchTalk },
        { listed: ["listed"] },
      ),
    ).toEqual({
      dropped: ["ended", "ended-secret"],
      asked: ["ended", "ended-secret", "hidden"],
    });
  });

  it("are asked about when the list could not be read again: what it holds is from before", async () => {
    const result = await dropped([talk("a")], { a: noSuchTalk }, { listed: ["a"], stale: true });
    expect(result.dropped).toEqual(["a"]);
  });

  it("stay when nothing answers, and nothing more is asked", async () => {
    expect(await dropped([talk("a"), talk("b")], { a: lost, b: noSuchTalk })).toEqual({
      dropped: [],
      asked: ["a"],
    });
  });

  it("stay when another account was turned to meanwhile", async () => {
    const result = await dropped(
      [talk("a"), talk("b")],
      { a: noSuchTalk },
      { current: () => false },
    );
    expect(result).toEqual({ dropped: [], asked: ["a"] });
  });
});
