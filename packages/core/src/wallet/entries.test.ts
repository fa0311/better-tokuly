import { create, wallet } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { entryKindKey, entryLook } from "./entries";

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
