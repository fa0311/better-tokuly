import { chat, create, fromDate } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { account } from "../testing/person";
import { goneRowsAfter, goneRowsNear, NO_GONE_ROWS } from "./gone-rows";
import { buildRows, type Row } from "./timeline";

const NOON = new Date(2026, 5, 1, 12).getTime();
const message = (seq: number, options: { sender?: string; day?: number; text?: string } = {}) =>
  create(chat.MessageSchema, {
    id: `m${seq}`,
    seq: BigInt(seq),
    kind: chat.MessageKind.TEXT,
    text: options.text ?? `text ${seq}`,
    sender: account(options.sender ?? "friend"),
    createdAt: fromDate(new Date(NOON + (options.day ?? 0) * 86_400_000 + seq * 1000)),
  });
const over =
  (...ids: string[]) =>
  (item: { id: string }) =>
    ids.includes(item.id);
const shape = (rows: Row[]) =>
  rows.map((row) =>
    row.type === "message" ? `${row.key}${row.first ? "<" : ""}${row.last ? ">" : ""}` : row.type,
  );
const start = (messages: chat.Message[]) => goneRowsAfter(NO_GONE_ROWS, messages, over());

describe("the room of a message that disappeared", () => {
  it("takes its row, and nothing around it changes", () => {
    const all = [
      message(1),
      message(2),
      message(3),
      message(4, { day: 1 }),
      message(5, { day: 1 }),
    ];
    const options = { myId: "me", unreadAfterSeq: 3n };
    expect(shape(buildRows(all, options))).toEqual([
      "day",
      "m1<",
      "m2",
      "m3>",
      "day",
      "unread",
      "m4<",
      "m5>",
    ]);
    // The first and the last of a run, and the one that a day and "unread from here" begin with.
    const left = [message(2), message(5, { day: 1 })];
    const held = goneRowsAfter(start(all), left, over("m1", "m3", "m4"));
    expect(shape(buildRows(left, { ...options, gone: held.rows }))).toEqual([
      "day",
      "gone",
      "m2",
      "gone",
      "day",
      "unread",
      "gone",
      "m5>",
    ]);
    expect(buildRows(left, { ...options, gone: held.rows }).map((row) => row.key)).toEqual(
      buildRows(all, options).map((row) => row.key),
    );
  });

  it("keeps nothing of what the message said", () => {
    const held = goneRowsAfter(start([message(1, { text: "secret words" })]), [], over("m1"));
    expect(held.rows).toHaveLength(1);
    expect(
      JSON.stringify(held, (_, value) => (typeof value === "bigint" ? `${value}` : value)),
    ).not.toContain("secret words");
  });

  it("is left only by what disappeared", () => {
    const held = goneRowsAfter(start([message(1), message(2)]), [message(2)], over());
    expect(held.rows).toEqual([]);
  });

  it("closes out of view, and stays in view", () => {
    const held = goneRowsAfter(
      start([message(1), message(2), message(3)]),
      [message(2)],
      over("m1", "m3"),
    );
    expect(goneRowsNear(held, new Set(["m2", "m3"])).rows.map((row) => row.key)).toEqual(["m3"]);
    expect(goneRowsNear(held, new Set(["m1", "m3"]))).toBe(held);
  });

  it("gives way to a message that a wrong clock took away too early", () => {
    const all = [message(1), message(2)];
    const held = goneRowsAfter(start(all), [message(2)], over("m1"));
    expect(goneRowsAfter(held, all, over()).rows).toEqual([]);
  });

  it("is not carried into another stretch of the conversation", () => {
    const held = goneRowsAfter(start([message(8), message(9)]), [message(9)], over("m8"));
    expect(goneRowsAfter(held, [message(1), message(2)], over()).rows).toEqual([]);
  });
});
