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
  const words = { t: (key: string) => key, language: "en" };
  const gift = create(wallet.LedgerEntrySchema, {
    id: "e1",
    kind: EntryKind.TRANSFER,
    amount: 100n,
    earningsDelta: 85n,
    fee: 15n,
    createdAt: { seconds: 1n },
    memoJson: '{"title":"Rose","colour":"red","purchase_id":"p1","app_id":"a1"}',
  });

  it("tells the fee to who received, as what it took", () => {
    expect(entryFacts(gift, words)).toMatchObject([
      { label: "entry.earnings", coins: 85n, signed: true },
      { label: "entry.amount", coins: 100n, signed: false },
      { label: "entry.fee", coins: -15n, signed: true },
      { label: "entry.when", kind: "time" },
      { label: "memo.title", text: "Rose" },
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

  const noted = (memo: object, coinsDelta = 1060n, language = "ja") =>
    entryFacts(create(wallet.LedgerEntrySchema, { coinsDelta, memoJson: JSON.stringify(memo) }), {
      ...words,
      language,
    })
      .slice(1, -1)
      .map((fact) => [
        fact.label,
        fact.kind === "coins" ? fact.coins : "text" in fact && fact.text,
      ]);

  it("says a purchase in the shop's words: the coins of its package, its bonus, how it was paid", () => {
    const purchase = { sku: "coins_1000", bonus_coins: 60, provider: "development" };
    expect(noted(purchase)).toEqual([
      ["memo.package", 1000n],
      ["memo.bonus", 60n],
      ["memo.provider", "provider.development"],
    ]);
    // Taken back; and without a bonus nothing is said of one.
    expect(noted({ ...purchase, bonus_coins: 0, provider: "stripe" }, -1000n)).toEqual([
      ["memo.package", 1000n],
      ["memo.provider", "Stripe"],
    ]);
  });

  it("writes days and numbers in the language shown", () => {
    expect(noted({ date: "2026-12-29", streak: 1234 })).toEqual([
      ["memo.streak", "1,234"],
      ["memo.date", "2026年12月29日"],
    ]);
    expect(noted({ day: "2026-12-29" }, 5n, "en")).toEqual([["memo.date", "Dec 29, 2026"]]);
  });

  it("says what a settlement was made of", () => {
    const settlement = {
      content_type: "video",
      impressions: 12_345,
      rpm_coins: 30,
      carry_before: 250,
      carry_after: 0,
    };
    expect(noted(settlement)).toEqual([
      ["memo.from", "memo.source.video"],
      ["memo.impressions", "12,345"],
      ["memo.perThousand", "30"],
      ["memo.carriedIn", "0.25"],
      ["memo.carriedOut", "0"],
    ]);
  });

  it("leaves out what only the server reads", () => {
    expect(noted({ mission: "note_3", paid_by: "u1", nested: { a: 1 } })).toEqual([]);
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
