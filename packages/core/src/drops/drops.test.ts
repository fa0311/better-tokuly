import { QueryClient } from "@tanstack/query-core";
import { Code, ConnectError, create, geo } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { mapKeys } from "../map/keys";
import { walletKeys } from "../wallet/keys";
import { giftAmounts, giftLine } from "./gift";
import { type DropDraft, dropAttempt, dropRequest, leaveDrop, mayLeave, whomLabel } from "./leave";
import { openDrop, seemsThere } from "./open";

const SPOT = { lat: 35, lng: 139 };
const sealed = create(geo.DropSchema, { id: "d", where: { id: "w", point: SPOT } });
/** So many metres north of it. */
const north = (meters: number, accuracyMeters = 5) => ({
  lat: SPOT.lat + meters / 111_195,
  lng: SPOT.lng,
  accuracyMeters,
});

describe("being where a drop lies", () => {
  it("is within a hundred metres, or a poor fix's own reach up to 250", () => {
    expect(seemsThere(north(95), sealed)).toBe(true);
    expect(seemsThere(north(105), sealed)).toBe(false);
    expect(seemsThere(north(180, 200), sealed)).toBe(true);
    expect(seemsThere(north(255, 2000), sealed)).toBe(false);
    expect(seemsThere(null, sealed)).toBe(false);
    expect(seemsThere(north(0), undefined)).toBe(false);
  });
});

const refusal = (reason: string) =>
  new ConnectError("no", Code.FailedPrecondition, { "x-tokuly-error": reason });

describe("opening one", () => {
  const setUp = (...answers: (geo.Drop | Error)[]) => {
    const queryClient = new QueryClient();
    const calls: string[] = [];
    const client = () =>
      ({
        openDrop: async () => {
          calls.push("open");
          const answer = answers.shift();
          if (answer instanceof Error) throw answer;
          return create(geo.OpenDropResponseSchema, { drop: answer });
        },
      }) as never;
    const report = vi.fn(async () => void calls.push("report"));
    return { queryClient, calls, open: () => openDrop(queryClient, client, "d", report) };
  };
  const opened = create(geo.DropSchema, { id: "d", content: { text: "hi" } });

  it.each([
    // Nothing lately, the last street they walked through, an app that is off by now.
    "DROP_POSITION_STALE",
    "DROP_NOT_HERE",
    "DROP_POSITION_MOCKED",
  ])("tells the server where the phone is now after %s, and asks once more", async (reason) => {
    const { queryClient, calls, open } = setUp(refusal(reason), opened);
    await open();
    expect(calls).toEqual(["open", "report", "open"]);
    expect(queryClient.getQueryData(mapKeys.drop("d"))).toBe(opened);
  });

  it("asks no third time, and reports nothing for another refusal", async () => {
    const away = setUp(refusal("DROP_NOT_HERE"), refusal("DROP_NOT_HERE"));
    await expect(away.open()).rejects.toThrow();
    expect(away.calls).toEqual(["open", "report", "open"]);
    const gone = setUp(refusal("DROP_GONE"));
    await expect(gone.open()).rejects.toThrow();
    expect(gone.calls).toEqual(["open"]);
    expect(gone.queryClient.getQueryData(mapKeys.drop("d"))).toBeUndefined();
  });
});

describe("leaving one", () => {
  const draft: DropDraft = {
    text: " hi ",
    pictureAssetIds: [],
    whom: "friends",
    circleId: "c",
    peopleIds: ["u"],
    giftCoins: 0,
    giftShares: 1,
  };

  it("needs something in it and somebody it is for", () => {
    expect(mayLeave(draft)).toBe(true);
    expect(mayLeave({ ...draft, text: "  " })).toBe(false);
    expect(mayLeave({ ...draft, text: "", stampId: "s" })).toBe(true);
    expect(mayLeave({ ...draft, text: "", pictureAssetIds: ["a"] })).toBe(true);
    expect(mayLeave({ ...draft, whom: "circle", circleId: "" })).toBe(false);
    expect(mayLeave({ ...draft, whom: "people", peopleIds: [] })).toBe(false);
  });

  it("names the place or the point, and only the audience that was chosen", () => {
    expect(dropRequest({ key: "k", spot: SPOT, draft })).toMatchObject({
      where: { case: "position", value: SPOT },
      text: "hi",
      audience: geo.DropAudience.FRIENDS,
      circleId: "",
      peopleIds: [],
    });
    const place = { ...SPOT, placeId: "p" };
    expect(
      dropRequest({ key: "k", spot: place, draft: { ...draft, whom: "people" } }),
    ).toMatchObject({
      where: { case: "placeId", value: "p" },
      circleId: "",
      peopleIds: ["u"],
    });
  });

  it("puts coins in it only when some were chosen, and names the attempt either way", () => {
    expect(dropRequest({ key: "k", spot: SPOT, draft })).toMatchObject({
      gift: undefined,
      idempotencyKey: "k",
    });
    const gift = { ...draft, giftCoins: 300, giftShares: 3 };
    expect(dropRequest({ key: "k", spot: SPOT, draft: gift }).gift).toEqual({
      coins: 300n,
      shares: 3,
    });
  });

  it("is the same attempt while the same is asked for", () => {
    let made = 0;
    const key = () => `key-${++made}`;
    const first = dropAttempt(undefined, SPOT, draft, key);
    expect(dropAttempt(first, { ...SPOT }, { ...draft }, key)).toBe(first);
    expect(dropAttempt(first, SPOT, { ...draft, giftCoins: 100 }, key).key).toBe("key-2");
    expect(dropAttempt(first, { ...SPOT, placeId: "p" }, draft, key).key).toBe("key-3");
  });

  it("reads the balance again after paying, and only then", async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(walletKeys.balance, {});
    const old = () => queryClient.getQueryState(walletKeys.balance)?.isInvalidated;
    const client = () =>
      ({ createDrop: async () => create(geo.CreateDropResponseSchema, { drop: sealed }) }) as never;
    await leaveDrop(queryClient, client, { key: "k", spot: SPOT, draft });
    expect(old()).toBe(false);
    const gift = { ...draft, giftCoins: 100 };
    await leaveDrop(queryClient, client, { key: "k", spot: SPOT, draft: gift });
    expect(old()).toBe(true);
  });

  it("says whom one's own is for", () => {
    const drop = create(geo.DropSchema, { audience: geo.DropAudience.CIRCLE });
    expect(whomLabel(drop)).toBe("map:drops.whom.circle");
  });
});

describe("a gift in one", () => {
  const { THERE, FOUND, RETURNED } = geo.DropGiftState;
  const line = (gift: object | undefined, opened = false) =>
    giftLine(
      create(geo.DropSchema, {
        gift,
        openedAt: opened ? { seconds: 1n } : undefined,
      } as object),
    );

  it("offers what the server takes", () => {
    expect(giftAmounts({ minCoins: 10n, maxCoins: 1000n })).toEqual([50, 100, 300, 500, 1000]);
    expect(giftAmounts({ minCoins: 100n, maxCoins: 400n })).toEqual([100, 300]);
    expect(giftAmounts({ minCoins: 10n, maxCoins: 20n })).toEqual([20]);
    expect(giftAmounts({ minCoins: 0n, maxCoins: 0n })).toEqual([]);
  });

  it("is told before the way there, and how it went after", () => {
    expect(line(undefined)).toBeUndefined();
    expect(line({ state: THERE })?.key).toBe("map:drops.gift.there");
    expect(line({ state: FOUND })?.key).toBe("map:drops.gift.found");
    expect(line({ state: FOUND }, true)?.key).toBe("map:drops.gift.late");
    for (const state of [THERE, FOUND, RETURNED])
      expect(line({ state, foundCoins: 70n }, true)).toEqual({
        key: "map:drops.gift.yours",
        coins: 70n,
      });
    // Opened by somebody who takes no coins: nothing was found, and nothing was missed.
    expect(line({ state: THERE }, true)).toBeUndefined();
  });
});
