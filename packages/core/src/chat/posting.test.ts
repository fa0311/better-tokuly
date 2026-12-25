import { chat, create, fromDate, type MessageInitShape } from "@tokuly/api";
import * as v from "valibot";
import { describe, expect, it } from "vitest";
import { abilitiesOf, countsAsUnread, isSilenced, whyNotWrite } from "./model";
import { accountOf, personaPerson, personId } from "./person";
import { afterPosting, mayPostAsGroup, nextPostAt, shownSender, signed } from "./posting";
import { personaNameRule } from "./rules";
import { buildRows } from "./timeline";

const NOW = Date.UTC(2026, 11, 25, 9);
const at = (ms: number) => fromDate(new Date(ms));
const { MEMBER, ADMIN } = chat.MemberRole;

type Init = MessageInitShape<typeof chat.ConversationSchema>;
const group = (role: chat.MemberRole, extra: object = {}, viewer: object = {}) =>
  create(chat.ConversationSchema, {
    id: "g",
    kind: chat.ConversationKind.ANONYMOUS_GROUP,
    name: "そうだん室",
    viewer: { role, requestState: chat.RequestState.ACCEPTED, ...viewer },
    ...extra,
  } as Init);
const said = (id: string, extra: object = {}) =>
  create(chat.MessageSchema, {
    id,
    clientId: id,
    kind: chat.MessageKind.TEXT,
    text: "やあ",
    createdAt: at(NOW),
    ...extra,
  } as MessageInitShape<typeof chat.MessageSchema>);

describe("who may write", () => {
  it("says why not, and holds managers to none of it", () => {
    expect(whyNotWrite(group(MEMBER), NOW)).toBeUndefined();
    expect(whyNotWrite(group(MEMBER, { onlyManagersPost: true }), NOW)).toBe("onlyManagers");
    expect(whyNotWrite(group(ADMIN, { onlyManagersPost: true }), NOW)).toBeUndefined();
    expect(whyNotWrite(group(MEMBER, {}, { silenced: true }), NOW)).toBe("silenced");
    expect(whyNotWrite(group(ADMIN, {}, { silenced: true }), NOW)).toBeUndefined();
    expect(whyNotWrite(group(ADMIN, { readOnly: true }), NOW)).toBe("readOnly");
  });

  it("ends a timed silence by itself", () => {
    const state = group(MEMBER, {}, { silenced: true, silencedUntil: at(NOW + 1000) }).viewer;
    expect(isSilenced(state, NOW)).toBe(true);
    expect(isSilenced(state, NOW + 1000)).toBe(false);
  });
});

describe("slow mode", () => {
  const slow = { slowModeSeconds: 30 };

  it("waits from the moment the server took the message", () => {
    const after = afterPosting(group(MEMBER, slow), said("m"));
    expect(nextPostAt(after, NOW + 1000)).toBe(NOW + 30_000);
    expect(nextPostAt(after, NOW + 30_000)).toBeUndefined();
  });

  it("does not hold for managers, nor once it is off", () => {
    const held = group(ADMIN, slow);
    expect(afterPosting(held, said("m"))).toBe(held);
    const next = { nextPostAt: at(NOW + 5000) };
    expect(nextPostAt(group(MEMBER, slow, next), NOW)).toBe(NOW + 5000);
    expect(nextPostAt(group(ADMIN, slow, next), NOW)).toBeUndefined();
    expect(nextPostAt(group(MEMBER, {}, next), NOW)).toBeUndefined();
  });
});

describe("posting as the group", () => {
  const conversation = group(MEMBER);
  const theirs = said("m", { asGroup: true });

  it("is for the managers of an anonymous group", () => {
    expect(mayPostAsGroup(group(ADMIN))).toBe(true);
    expect(mayPostAsGroup(conversation)).toBe(false);
    expect(mayPostAsGroup(group(ADMIN, { kind: chat.ConversationKind.GROUP }))).toBe(false);
  });

  it("is drawn from the group, and so is an answer's quote", () => {
    const answer = said("a", {
      sender: personaPerson("p"),
      replyTo: { messageId: "m", asGroup: true },
    });
    const [first, second] = signed([theirs, answer], conversation);
    expect(accountOf(first?.sender)).toMatchObject({ id: "g", displayName: "そうだん室" });
    expect(personId(second?.sender)).toBe("p");
    expect(personId(second?.replyTo?.sender)).toBe("g");
  });

  it("stays its author's own in the conversation, and is the group's in a list", () => {
    const own = said("m", { asGroup: true, sender: personaPerson("p") });
    expect(personId(signed([own], conversation)[0]?.sender)).toBe("p");
    expect(personId(shownSender(own, conversation))).toBe("g");
  });

  it("leaves other messages as they are", () => {
    const messages = [said("m", { sender: personaPerson("p") })];
    expect(signed(messages, conversation)).toBe(messages);
  });

  it("counts as unread, starts a run of its own, and is not the AI's to read", () => {
    expect(countsAsUnread(theirs)).toBe(true);
    const own = said("1", { sender: personaPerson("p"), seq: 1n });
    const asGroup = said("2", { sender: personaPerson("p"), seq: 2n, asGroup: true });
    const rows = buildRows([own, asGroup], { myId: "p", pending: [], unreadAfterSeq: undefined });
    expect(rows.flatMap((row) => (row.type === "message" ? [row.first] : []))).toEqual([
      true,
      true,
    ]);
    const context = {
      myId: "p",
      role: MEMBER,
      writable: true,
      open: true,
      accepted: true,
      editWindowSeconds: 900,
    };
    const [drawn] = signed([theirs], conversation);
    expect(drawn && abilitiesOf(drawn, context).translate).toBe(false);
  });
});

it("a persona's name is one word that can be mentioned", () => {
  for (const name of ["ねむいクマ", "a", "あ".repeat(20)])
    expect(v.is(personaNameRule, name), name).toBe(true);
  for (const name of ["", "ねむい クマ", "ねむい　クマ", "@kuma", "あ".repeat(21)])
    expect(v.is(personaNameRule, name), name).toBe(false);
});
