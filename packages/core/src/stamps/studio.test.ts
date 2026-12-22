import { QueryClient } from "@tanstack/query-core";
import { create, stamp } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { stampKeys } from "./keys";
import { nameFromFile, netEarnings, packChanged, packState } from "./studio";

const { PackStatus } = stamp;
const pack = (status: stamp.PackStatus, more: { official?: boolean; pending?: number } = {}) =>
  create(stamp.PackSchema, {
    summary: { id: "p1", shortId: "neko", status, stampCount: 3, official: more.official },
    stamps: [{ stampRef: { id: "s1" } }, { stampRef: { id: "s2" }, pendingReview: true }],
    review: { pendingStampCount: more.pending ?? 0 },
  });

describe("what a creator keeps of a sale", () => {
  it("takes the platform's share and rounds down to whole coins", () => {
    expect(netEarnings(100, 30)).toBe(70);
    expect(netEarnings(15, 30)).toBe(10);
    expect(netEarnings(10, 0)).toBe(10);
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
