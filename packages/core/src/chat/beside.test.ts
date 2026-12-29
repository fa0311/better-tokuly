import { chat, create, fromDate } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { besideOf, readersOf } from "./beside";

const message = { pinned: false, deleted: false, editedAt: undefined };
const mine = { own: true, last: false, readers: 0 };

describe("what stands beside a message", () => {
  it("is said of the very message, also in the middle of a run", () => {
    const edited = { ...message, editedAt: fromDate(new Date(1)) };
    expect(besideOf(edited, { ...mine, readers: 2 })).toEqual({
      pinned: false,
      read: "said",
      edited: true,
      time: false,
    });
  });

  it("keeps the place of 既読 until somebody read it", () => {
    expect(besideOf(message, mine).read).toBe("room");
    expect(besideOf(message, { ...mine, own: false, readers: 3 }).read).toBeUndefined();
  });

  it("says nothing of a message that was taken back but its time", () => {
    const gone = { ...message, deleted: true, editedAt: fromDate(new Date(1)) };
    expect(besideOf(gone, { own: true, last: true, readers: 1 })).toEqual({
      pinned: false,
      read: undefined,
      edited: false,
      time: true,
    });
  });
});

describe("how many read a message", () => {
  const said = { seq: 5n, readCount: 4 };
  const cursors = {
    me: { joinedSeq: 0n, readSeq: 9n },
    a: { joinedSeq: 0n, readSeq: 5n },
    b: { joinedSeq: 0n, readSeq: 4n },
    late: { joinedSeq: 7n, readSeq: 9n },
  };

  it("counts the others who came before it and read as far", () => {
    const talk = create(chat.ConversationSchema, { kind: chat.ConversationKind.GROUP });
    expect(readersOf(talk, said, cursors, "me")).toBe(1);
    expect(readersOf(talk, said, undefined, "me")).toBe(0);
  });
});
