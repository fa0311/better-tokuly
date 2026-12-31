import { chat, create, fromDate } from "@tokuly/api";
import { expect, it } from "vitest";
import { stillThere } from "./expiry";

const message = (id: string, more: { deleted?: boolean; goneAt?: number } = {}) =>
  create(chat.MessageSchema, {
    id,
    deleted: more.deleted,
    expiresAt: more.goneAt === undefined ? undefined : fromDate(new Date(more.goneAt)),
  });

it("goes on with a message that is there, whatever became of the others", () => {
  const one = message("a");
  expect(stillThere(one, [message("a"), message("b", { deleted: true })])).toBe(one);
  // Not read here: nothing says that it is gone.
  expect(stillThere(one, [])).toBe(one);
  expect(stillThere(null, [])).toBeUndefined();
});

it("lets go of one that was unsent, or that disappeared", () => {
  expect(stillThere(message("a"), [message("a", { deleted: true })])).toBeUndefined();
  expect(stillThere(message("a", { goneAt: Date.now() - 1000 }), [])).toBeUndefined();
});
