import { describe, expect, it } from "vitest";
import {
  NO_NUDGE,
  nudgeCoolDown,
  nudgeLater,
  nudgeMomentFits,
  nudgeMomentUsed,
  nudgeResting,
} from "./index";

const DAY = 24 * 60 * 60_000;
/** Some moment to start from (0 means "never"). */
const T = 1_800_000_000_000;

describe("nudge", () => {
  it("is not resting before anyone said later", () => {
    expect(nudgeResting(NO_NUDGE, 1_000)).toBe(false);
  });

  it("rests 3 days, then 7, 14, and 30 from then on", () => {
    expect([1, 2, 3, 4, 5, 9].map(nudgeCoolDown)).toEqual(
      [3, 7, 14, 30, 30, 30].map((d) => d * DAY),
    );
    const once = nudgeLater(NO_NUDGE, T);
    expect(nudgeResting(once, T + 3 * DAY - 1)).toBe(true);
    expect(nudgeResting(once, T + 3 * DAY)).toBe(false);
    const twice = nudgeLater(once, T + 3 * DAY);
    expect(nudgeResting(twice, T + 9 * DAY)).toBe(true);
    expect(nudgeResting(twice, T + 10 * DAY)).toBe(false);
  });

  it("lets each moment bring it back once, not within a day of a later", () => {
    const later = nudgeLater(NO_NUDGE, T);
    expect(nudgeMomentFits(later, "friend", T + DAY / 2)).toBe(false);
    expect(nudgeMomentFits(later, "friend", T + DAY)).toBe(true);
    const used = nudgeMomentUsed(later, "friend");
    expect(nudgeMomentFits(used, "friend", T + 5 * DAY)).toBe(false);
    expect(nudgeMomentFits(used, "message", T + 5 * DAY)).toBe(true);
  });
});
