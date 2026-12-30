import { chat, fromDate, type MessageInitShape } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { make } from "../testing/make";
import { account } from "../testing/person";
import type { OutgoingMessage } from "./outgoing";
import { unlistedUnsent, withUnsent } from "./unsent-rows";

const talk = (
  id: string,
  extra: MessageInitShape<typeof chat.ConversationSchema> = {},
): chat.Conversation =>
  make(
    chat.ConversationSchema,
    {
      id,
      kind: chat.ConversationKind.DIRECT,
      members: [account("me"), account(id)],
      lastSeq: 3n,
      lastActivityAt: fromDate(new Date(2026, 10, 3)),
      viewer: { requestState: chat.RequestState.ACCEPTED },
    },
    extra,
  );

const unsent = (conversationId: string, extra: Partial<OutgoingMessage> = {}): OutgoingMessage => ({
  clientId: "client-1",
  conversationId,
  createdAt: new Date(2026, 10, 4).getTime(),
  text: "はじめまして",
  status: "failed",
  progress: 0,
  ...extra,
});

const ids = (rows: chat.Conversation[]) => rows.map(({ id }) => id);

describe("a talk whose first message is not out", () => {
  const empty = talk("aoi", { lastSeq: 0n, lastActivityAt: fromDate(new Date(2026, 1, 1)) });
  const listed = [talk("fresh", { lastActivityAt: fromDate(new Date(2026, 10, 5)) }), talk("ren")];

  it("is looked for only while something in it is unsent, and not among the rows there are", () => {
    const items = { aoi: [unsent("aoi")], ren: [unsent("ren")], yui: [], mio: [unsent("mio")] };
    expect(unlistedUnsent(items, listed)).toEqual(["aoi", "mio"]);
    // On its first way it is there in a moment.
    expect(unlistedUnsent({ aoi: [unsent("aoi", { status: "sending" })] }, listed)).toEqual([]);
  });

  it("has a row where it was written", () => {
    const items = { aoi: [unsent("aoi")] };
    expect(ids(withUnsent(listed, "inbox", [empty], items))).toEqual(["fresh", "aoi", "ren"]);
    expect(withUnsent(listed, "archived", [empty], items)).toBe(listed);
    expect(withUnsent(listed, "inbox", [empty], {})).toBe(listed);
  });

  it("leaves a talk that was written in to the page of the list it is on", () => {
    expect(withUnsent(listed, "inbox", [talk("mio")], { mio: [unsent("mio")] })).toBe(listed);
  });
});
