import { fromDate } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { bonusLadder, bonusUnlocked, nextBonusIn } from "./bonus";

const cycle = [10n, 10n, 15n, 15n, 20n, 20n, 50n];
const states = (bonus: { claimable: boolean; streak: number; nextCycleDay: number }) =>
  bonusLadder({ ...bonus, cycle })
    .map(({ state }) => state[0])
    .join("");

describe("the bonus ladder", () => {
  it("ticks the days before the next one, and points at it while it waits", () => {
    expect(states({ claimable: true, streak: 0, nextCycleDay: 1 })).toBe("naaaaaa");
    expect(states({ claimable: true, streak: 2, nextCycleDay: 3 })).toBe("ddnaaaa");
    expect(states({ claimable: false, streak: 3, nextCycleDay: 4 })).toBe("dddaaaa");
  });

  it("shows a finished round as complete until the next day", () => {
    expect(states({ claimable: false, streak: 7, nextCycleDay: 1 })).toBe("ddddddd");
    expect(states({ claimable: true, streak: 7, nextCycleDay: 1 })).toBe("naaaaaa");
  });
});

describe("the next bonus", () => {
  const nextClaimAt = fromDate(new Date(7_200_000));

  it("says how long it is away", () => {
    expect(nextBonusIn({ nextClaimAt }, 0)).toEqual({
      key: "bonus.nextInHours",
      values: { hours: 2, minutes: 0 },
    });
    expect(nextBonusIn({ nextClaimAt: undefined }, 0)).toBeUndefined();
  });

  it("is asked for once its time came, and not while it already waits", () => {
    expect(bonusUnlocked({ claimable: false, nextClaimAt }, 7_199_999)).toBe(false);
    expect(bonusUnlocked({ claimable: false, nextClaimAt }, 7_200_000)).toBe(true);
    expect(bonusUnlocked({ claimable: true, nextClaimAt }, 7_200_000)).toBe(false);
    expect(bonusUnlocked({ claimable: false, nextClaimAt: undefined }, 7_200_000)).toBe(false);
    expect(bonusUnlocked(null, 7_200_000)).toBe(false);
  });
});
