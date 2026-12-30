import { chat, create, fromDate } from "@tokuly/api";
import { expect, it } from "vitest";
import { isPassing } from "./passing";

const message = (init: Parameters<typeof create<typeof chat.MessageSchema>>[1]) =>
  create(chat.MessageSchema, init);

it("is a POV answer nobody saved, not a disappearing message", () => {
  expect(isPassing(message({ text: "写真" }))).toBe(false);
  expect(isPassing(message({ expiresAt: fromDate(new Date()) }))).toBe(false);
  expect(isPassing(message({ povReply: { saved: false } }))).toBe(true);
  expect(isPassing(message({ povReply: { saved: true } }))).toBe(false);
});
