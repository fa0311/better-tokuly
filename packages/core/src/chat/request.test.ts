import { chat, create } from "@tokuly/api";
import { expect, test } from "vitest";
import {
  emptyTalk,
  requestLine,
  requestOf,
  requestSteps,
  secretTalkOffer,
  talksOnce,
} from "./request";

const { ACCEPTED, PENDING, DECLINED } = chat.RequestState;
const talk = (
  requestState: chat.RequestState,
  requestMessagesLeft: number,
  { lastSeq = 1n, historyFromSeq = 0n, kind = chat.ConversationKind.DIRECT } = {},
) =>
  create(chat.ConversationSchema, {
    kind,
    lastSeq,
    viewer: { requestState, requestMessagesLeft, historyFromSeq },
  });
const offered = (conversation: chat.Conversation) =>
  requestSteps(conversation).map(({ key }) => key);

test("a request asks the one who got it, and waits for the one who sent it", () => {
  expect(requestOf(talk(PENDING, -1))).toBe("asks");
  expect(requestOf(talk(ACCEPTED, 2))).toBe("waits");
  // Nothing more may be sent until it is answered.
  expect(requestOf(talk(ACCEPTED, 0))).toBe("waits");
});

test("who got it answers, who sent it takes it back", () => {
  expect(offered(talk(PENDING, -1))).toEqual(["accept", "decline"]);
  expect(offered(talk(ACCEPTED, 0))).toEqual(["withdraw"]);
});

test("an answered one is a talk like any other", () => {
  expect(requestOf(talk(ACCEPTED, -1))).toBeUndefined();
  expect(requestOf(talk(DECLINED, -1))).toBeUndefined();
  expect(offered(talk(ACCEPTED, -1))).toEqual([]);
});

test("there is none before the first message, nor once it was taken back", () => {
  expect(requestOf(talk(ACCEPTED, 3, { lastSeq: 0n }))).toBeUndefined();
  for (const [state, left] of [
    [ACCEPTED, 1],
    [PENDING, -1],
  ] as const)
    expect(requestOf(talk(state, left, { lastSeq: 2n, historyFromSeq: 2n }))).toBeUndefined();
});

test("a secret talk asks before anything can be written in it", () => {
  const secret = { lastSeq: 0n, kind: chat.ConversationKind.SECRET };
  expect(offered(talk(PENDING, -1, secret))).toEqual(["accept", "decline"]);
  expect(requestOf(talk(ACCEPTED, -1, secret))).toBeUndefined();
});

test("it says how much may be written, what is waited for, and who writes next", () => {
  const said = (...given: Parameters<typeof talk>) => requestLine(talk(...given))?.key;
  expect(said(ACCEPTED, 2)).toBe("composer.requestLeft");
  expect(said(ACCEPTED, 0)).toBe("composer.requestWaiting");
  expect(said(ACCEPTED, 0, { lastSeq: 3n, historyFromSeq: 3n })).toBe("composer.requestSpent");
  expect(said(ACCEPTED, -1)).toBeUndefined();
});

test("an empty talk offers a wave only where one is taken, and says who writes next", () => {
  const empty = { lastSeq: 0n };
  expect(emptyTalk(talk(ACCEPTED, 3, empty), undefined)).toBe("greets");
  expect(emptyTalk(talk(ACCEPTED, -1, empty), undefined)).toBe("greets");
  // Taken back with some left, and with none.
  const taken = { lastSeq: 3n, historyFromSeq: 3n };
  expect(emptyTalk(talk(ACCEPTED, 1, taken), undefined)).toBe("greets");
  expect(emptyTalk(talk(ACCEPTED, 0, taken), undefined)).toBe("waits");
  expect(emptyTalk(talk(DECLINED, -1, empty), "readOnly")).toBe("closed");
  const secret = { ...empty, kind: chat.ConversationKind.SECRET };
  expect(emptyTalk(talk(PENDING, -1, secret), undefined)).toBe("starts");
  expect(emptyTalk(talk(ACCEPTED, -1, secret), undefined)).toBe("starts");
});

test("a secret talk is started with friends, and while nobody knows whether they are", () => {
  const start = { key: "start", label: "secret.start", userId: "ren" };
  expect(secretTalkOffer(withRen(), "me", { ren: {} })).toEqual(start);
  expect(secretTalkOffer(withRen(), "me", {})).toBeUndefined();
  expect(secretTalkOffer(withRen(), "me", undefined)).toEqual(start);
  // A request waits: they are none, whatever is still being read.
  expect(secretTalkOffer(withRen({ left: 2 }), "me", undefined)).toBeUndefined();
  const secret = { kind: chat.ConversationKind.SECRET };
  expect(secretTalkOffer(withRen(secret), "me", { ren: {} })).toBeUndefined();
});

test("the secret talk two people have is opened, whatever became of them", () => {
  const open = { key: "open", label: "secret.open", id: "s1" };
  const secretTalkId = "s1";
  expect(secretTalkOffer(withRen({ secretTalkId }), "me", { ren: {} })).toEqual(open);
  expect(secretTalkOffer(withRen({ secretTalkId }), "me", {})).toEqual(open);
  expect(secretTalkOffer(withRen({ secretTalkId, left: 0 }), "me", {})).toEqual(open);
  expect(secretTalkOffer(withRen({ secretTalkId, readOnly: true }), "me", {})).toEqual(open);
});

function withRen({
  left = -1,
  kind = chat.ConversationKind.DIRECT,
  secretTalkId = "",
  readOnly = false,
} = {}) {
  return create(chat.ConversationSchema, {
    kind,
    readOnly,
    lastSeq: 1n,
    viewer: { requestState: ACCEPTED, requestMessagesLeft: left, secretTalkId },
    members: ["me", "ren"].map((id) => ({ who: { case: "account" as const, value: { id } } })),
  });
}

test("a list that keeps an answered request has the talk once when it is written to again", () => {
  const row = (id: string, lastSeq: bigint) => ({ id, lastSeq });
  const [answered, other, again] = [row("a", 1n), row("b", 4n), row("a", 2n)];
  expect(talksOnce([answered, other])).toEqual([answered, other]);
  expect(talksOnce([again, answered, other])).toEqual([again, other]);
});
