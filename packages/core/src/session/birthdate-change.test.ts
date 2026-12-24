import { identity } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { birthdateEffects } from "./birthdate-change";

describe("birthdateEffects", () => {
  const { CORRECTION, REQUEST } = identity.BirthdateChangeRoute;
  const { UNSPECIFIED, UNDER_18, UNDER_16, TOO_YOUNG } = identity.BirthdateLimits;

  it("says of a request who decides, and nothing of the kind of an own correction", () => {
    expect(birthdateEffects({ route: CORRECTION, limits: UNSPECIFIED }, { minor: false })).toEqual([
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
    expect(limits(UNDER_18, false)).toEqual(["under18", "defaults", "otherServers"]);
    expect(limits(UNDER_16, false)).toEqual(["under18", "under16", "defaults", "otherServers"]);
    expect(limits(UNDER_16, true)).toEqual(["under16", "defaults"]);
    expect(limits(TOO_YOUNG, false)).toEqual(["tooYoung", "under18", "defaults", "otherServers"]);
  });
});
