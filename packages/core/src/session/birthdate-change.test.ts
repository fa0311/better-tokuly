import { create, fromDate, identity } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { birthdateEffects, birthdateStage } from "./birthdate-change";

describe("birthdateStage", () => {
  const NOW = Date.UTC(2026, 11, 24);
  const stage = (state: Parameters<typeof create<typeof identity.BirthdateStateSchema>>[1]) =>
    birthdateStage(create(identity.BirthdateStateSchema, state), NOW);
  const later = fromDate(new Date(NOW + 86_400_000));

  it("shows what waits before anything else", () => {
    expect(stage({ correctionLeft: true, waiting: { birthdate: "2010-01-01" } })).toBe("waiting");
  });

  it("offers the form, and after a refusal only what takes no moderator", () => {
    expect(stage({ correctionLeft: true })).toBe("form");
    expect(stage({ correctionLeft: false })).toBe("form");
    expect(stage({ correctionLeft: true, nextRequestAt: later })).toBe("form");
    expect(stage({ correctionLeft: false, nextRequestAt: later })).toBe("later");
    expect(stage({ correctionLeft: false, nextRequestAt: fromDate(new Date(NOW - 1)) })).toBe(
      "form",
    );
  });
});

describe("birthdateEffects", () => {
  const { CORRECTION, REQUEST } = identity.BirthdateChangeRoute;
  const { UNSPECIFIED, UNDER_18, UNDER_16, TOO_YOUNG } = identity.BirthdateLimits;

  it("says of an own correction that there is one, and of a request who decides", () => {
    expect(birthdateEffects({ route: CORRECTION, limits: UNSPECIFIED }, { minor: false })).toEqual([
      "once",
      "unchanged",
      "private",
    ]);
    expect(birthdateEffects({ route: REQUEST, limits: UNSPECIFIED }, { minor: true })).toEqual([
      "asked",
      "unchanged",
      "private",
    ]);
  });

  it("names every limit that begins at once, and not one that applies already", () => {
    const limits = (limit: identity.BirthdateLimits, minor: boolean) =>
      birthdateEffects({ route: REQUEST, limits: limit }, { minor }).slice(1, -1);
    expect(limits(UNDER_18, false)).toEqual(["under18", "defaults"]);
    expect(limits(UNDER_16, false)).toEqual(["under18", "under16", "defaults"]);
    expect(limits(UNDER_16, true)).toEqual(["under16", "defaults"]);
    expect(limits(TOO_YOUNG, false)).toEqual(["tooYoung", "under18", "defaults"]);
  });
});
