import { QueryClient } from "@tanstack/query-core";
import { create, stamp } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { stampKeys } from "./keys";
import {
  carryPackEdits,
  dropPack,
  isStampFile,
  nameFromFile,
  netEarnings,
  packChanged,
  packChanges,
  packForm,
  packState,
  stampTextChanges,
} from "./studio";

const { PackStatus } = stamp;
const pack = (status: stamp.PackStatus, more: { official?: boolean; pending?: number } = {}) =>
  create(stamp.PackSchema, {
    summary: { id: "p1", shortId: "neko", status, stampCount: 3, official: more.official },
    stamps: [{ stampRef: { id: "s1" } }, { stampRef: { id: "s2" }, pendingReview: true }],
    review: { pendingStampCount: more.pending ?? 0 },
  });

describe("what a creator keeps of a sale", () => {
  it("takes the platform's share, rounded down to whole coins as the ledger does", () => {
    expect(netEarnings(100, 30)).toBe(70);
    expect(netEarnings(15, 30)).toBe(11);
    expect(netEarnings(105, 30)).toBe(74);
    expect(netEarnings(10, 0)).toBe(10);
  });
});

describe("a deleted pack", () => {
  it("is out of the creator's packs at once", () => {
    const queryClient = new QueryClient();
    const mine = [...stampKeys.everyMyPacks, 0];
    const packs = ["p1", "p2"].map((id) => create(stamp.PackSummarySchema, { id }));
    queryClient.setQueryData(mine, { pages: [{ packs }], pageParams: [""] });
    dropPack(queryClient, "p1");
    expect(queryClient.getQueryData(mine)).toMatchObject({ pages: [{ packs: [{ id: "p2" }] }] });
  });
});

describe("what a pack allows", () => {
  it("adds to a published pack only without review", () => {
    const profile = { trusted: false, maxStampsPerPack: 40 };
    expect(packState(pack(PackStatus.DRAFT), profile).canAdd).toBe(true);
    expect(packState(pack(PackStatus.PUBLISHED), profile).canAdd).toBe(false);
    expect(packState(pack(PackStatus.PUBLISHED, { official: true }), profile).canAdd).toBe(true);
    expect(packState(pack(PackStatus.PUBLISHED), { ...profile, trusted: true }).canAdd).toBe(true);
    expect(packState(pack(PackStatus.IN_REVIEW), { ...profile, trusted: true }).canAdd).toBe(false);
    expect(packState(pack(PackStatus.DRAFT), profile).room).toBe(37);
  });

  it("submits a draft and one that was declined or taken down", () => {
    const submittable = (status: stamp.PackStatus) =>
      packState(pack(status), undefined).submittable;
    expect([PackStatus.DRAFT, PackStatus.REJECTED, PackStatus.REMOVED].every(submittable)).toBe(
      true,
    );
    expect([PackStatus.IN_REVIEW, PackStatus.PUBLISHED].some(submittable)).toBe(false);
  });

  it("counts waiting stamps only beside approved ones", () => {
    expect(packState(pack(PackStatus.PUBLISHED, { pending: 1 }), undefined).pendingStamps).toBe(1);
    expect(packState(pack(PackStatus.DRAFT, { pending: 3 }), undefined).pendingStamps).toBe(0);
    expect(packState(pack(PackStatus.IN_REVIEW, { pending: 1 }), undefined).pendingStamps).toBe(0);
  });
});

describe("saving a listing", () => {
  const before = packForm({
    name: "ねこ",
    description: "",
    tags: ["ねこ"],
    price: 100,
    adultsOnly: false,
  });

  it("sends only what was changed, so a price set elsewhere stays", () => {
    expect(packChanges(before, { ...before, name: "ねこ ", tags: "ねこ" })).toEqual({});
    expect(packChanges(before, { ...before, name: "いぬ" })).toEqual({ name: "いぬ" });
    expect(packChanges(before, { ...before, tags: "" })).toEqual({ tags: { tags: [] } });
    expect(packChanges(before, { ...before, paid: false })).toEqual({ price: 0 });
    expect(packChanges(before, { ...before, adultsOnly: true })).toEqual({ adultsOnly: true });
  });

  it("keeps what was typed over a newer state, and follows it in the rest", () => {
    const now = packForm({
      name: "ねこ2",
      description: "新しい",
      tags: [],
      price: 200,
      adultsOnly: false,
    });
    expect(carryPackEdits(before, { ...before, name: "いぬ" }, now)).toEqual({
      ...now,
      name: "いぬ",
    });
    expect(carryPackEdits(before, { ...before, paid: false }, now)).toMatchObject({
      name: "ねこ2",
      paid: false,
    });
  });
});

describe("saving a stamp's text", () => {
  it("sends only what was changed", () => {
    const before = { name: "a", emoji: "😆", keywords: "x y" };
    expect(stampTextChanges(before, { ...before, keywords: "x、y" })).toEqual({});
    expect(stampTextChanges(before, { ...before, emoji: "" })).toEqual({ emoji: "" });
    expect(stampTextChanges(before, { ...before, keywords: "x" })).toEqual({
      keywords: { keywords: ["x"] },
    });
  });
});

describe("a file for a stamp", () => {
  it("is a picture or a dotLottie animation", () => {
    expect(isStampFile("a.LOTTIE")).toBe(true);
    expect(isStampFile("image", "image/webp")).toBe(true);
    expect(isStampFile("backup.zip", "application/zip")).toBe(false);
    expect(isStampFile("a.heic", "image/heic")).toBe(false);
  });
});

describe("a name from a file", () => {
  it("drops the extension and the separators, and never cuts a character in two", () => {
    expect(nameFromFile("happy_cat-01.png")).toBe("happy cat 01");
    expect(nameFromFile(`${"👨‍👩‍👧".repeat(50)}.png`)).toBe("👨‍👩‍👧".repeat(40));
  });
});

describe("a changed pack", () => {
  it("is shown under every id its page opens by", async () => {
    const client = new QueryClient();
    const next = pack(PackStatus.DRAFT);
    await packChanged(client, next, "neko");
    expect(client.getQueryData(stampKeys.pack("neko"))).toBe(next);
    expect(client.getQueryData(stampKeys.pack("p1"))).toBe(next);
  });
});
