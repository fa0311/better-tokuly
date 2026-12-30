import { chat, create } from "@tokuly/api";
import { expect, test } from "vitest";
import { requestOf } from "./request";

const { ACCEPTED, PENDING, DECLINED } = chat.RequestState;
const talk = (requestState: chat.RequestState, requestMessagesLeft: number) =>
  create(chat.ConversationSchema, { viewer: { requestState, requestMessagesLeft } });

test("a request asks the one who got it, and waits for the one who sent it", () => {
  expect(requestOf(talk(PENDING, -1))).toBe("asks");
  expect(requestOf(talk(ACCEPTED, 2))).toBe("waits");
  // Nothing more may be sent until it is answered.
  expect(requestOf(talk(ACCEPTED, 0))).toBe("waits");
});

test("an answered one is a talk like any other", () => {
  expect(requestOf(talk(ACCEPTED, -1))).toBeUndefined();
  expect(requestOf(talk(DECLINED, -1))).toBeUndefined();
});
