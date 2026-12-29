import { create, wallet } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { entryFacts, entryKindKey, entryLinks, entryLook, entryTitle } from "./entries";

const { EntryKind } = wallet;
const entry = (init: { kind: wallet.EntryKind; reason?: string; coinsDelta?: bigint }) =>
  create(wallet.LedgerEntrySchema, init);

describe("entryLook", () => {
  it("goes by what the movement was for", () => {
    expect(entryLook(entry({ kind: EntryKind.SPEND, reason: "live.gift" }))).toEqual({
      icon: "live",
      tint: "pink",
    });
    expect(entryLook(entry({ kind: EntryKind.GRANT, reason: "daily_bonus" })).icon).toBe("bonus");
  });

  it("shows a refund as one, whatever was bought", () => {
    expect(entryLook(entry({ kind: EntryKind.REFUND, reason: "live.gift" })).icon).toBe("refund");
  });

  it("goes by the kind where the reason says nothing known", () => {
    expect(entryLook(entry({ kind: EntryKind.TRANSFER, reason: "tip" })).icon).toBe("transfer");
    expect(entryLook(entry({ kind: EntryKind.ADJUSTMENT, reason: "" })).tint).toBe("plain");
    expect(entryLook(entry({ kind: EntryKind.UNSPECIFIED, reason: "constructor" })).icon).toBe(
      "coins",
    );
  });
});

describe("entryKindKey", () => {
  it("tells the two sides of a transfer apart", () => {
    expect(entryKindKey(entry({ kind: EntryKind.TRANSFER, coinsDelta: -5n }))).toBe("kind.sent");
    expect(entryKindKey(entry({ kind: EntryKind.TRANSFER, coinsDelta: 5n }))).toBe("kind.received");
  });

  it("has a word for a kind it does not know", () => {
    expect(entryKindKey(entry({ kind: 99 as wallet.EntryKind }))).toBe("kind.other");
  });
});

describe("everything about a movement", () => {
  const words = { t: (key: string) => key, exists: (key: string) => key === "wallet:memo.sku" };
  const gift = create(wallet.LedgerEntrySchema, {
    id: "e1",
    kind: EntryKind.TRANSFER,
    amount: 100n,
    earningsDelta: 85n,
    fee: 15n,
    createdAt: { seconds: 1n },
    memoJson: '{"sku":"rose","colour":"red","purchase_id":"p1","app_id":"a1"}',
  });

  it("tells the fee to who received, as what it took", () => {
    expect(entryFacts(gift, words)).toMatchObject([
      { label: "entry.earnings", coins: 85n, signed: true },
      { label: "entry.amount", coins: 100n, signed: false },
      { label: "entry.fee", coins: -15n, signed: true },
      { label: "entry.when", kind: "time" },
      { label: "memo.sku", text: "rose" },
      { label: "colour", text: "red" },
      { label: "entry.id", kind: "id", text: "e1" },
    ]);
    const paid = { ...gift, coinsDelta: -100n, earningsDelta: 0n };
    expect(entryFacts(paid, words).map(({ label }) => label)).not.toContain("entry.fee");
  });

  it("names what a refund takes back", () => {
    const refund = { ...gift, refunded: true, refundOfEntryId: "e0" };
    expect(entryFacts(refund, words)).toMatchObject(
      expect.arrayContaining([
        { label: "entry.state", kind: "text", text: "ledger.refunded" },
        { label: "entry.refundOf", kind: "id", text: "e0" },
      ]),
    );
  });

  it("leads to what its memo names", () => {
    expect(entryLinks(gift).map(({ to, id }) => [to, id])).toEqual([
      ["purchase", "p1"],
      ["app", "a1"],
    ]);
    expect(entryLinks({ memoJson: "" })).toEqual([]);
  });

  it("is called what the server says, or by its kind", () => {
    expect(entryTitle({ ...gift, description: "ギフト" }, words.t)).toBe("ギフト");
    expect(entryTitle(gift, words.t)).toBe("kind.received");
  });
});
