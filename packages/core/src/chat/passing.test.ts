import { chat, create, fromDate } from "@tokuly/api";
import { expect, it } from "vitest";
import { isPassing } from "./passing";

const message = (init: Parameters<typeof create<typeof chat.MessageSchema>>[1]) =>
  create(chat.MessageSchema, init);

it("is what goes away again: a disappearing message, and a POV answer nobody saved", () => {
  expect(isPassing(message({ text: "写真" }))).toBe(false);
  expect(isPassing(message({ expiresAt: fromDate(new Date()) }))).toBe(true);
  expect(isPassing(message({ povReply: { saved: false } }))).toBe(true);
  expect(isPassing(message({ povReply: { saved: true } }))).toBe(false);
});
