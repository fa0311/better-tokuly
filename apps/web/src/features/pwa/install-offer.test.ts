import { describe, expect, it } from "vitest";
import { installOffer } from "./install-offer";

describe("installOffer", () => {
  it("offers the home screen first and the app beside it when both are there", () => {
    expect(installOffer("https://play.example/app", true, false)).toEqual({
      app: true,
      home: "prompt",
      first: "home",
    });
    expect(installOffer("https://apps.example/app", false, true)).toEqual({
      app: true,
      home: "guide",
      first: "home",
    });
  });

  it("puts the app first once it is preferred", () => {
    expect(installOffer("https://play.example/app", true, false, false).first).toBe("app");
  });

  it("offers what there is when only one is", () => {
    expect(installOffer("https://play.example/app", false, false)).toEqual({
      app: true,
      home: null,
      first: "app",
    });
    expect(installOffer(null, true, false)).toEqual({ app: false, home: "prompt", first: "home" });
    expect(installOffer(null, false, false)).toEqual({ app: false, home: null, first: null });
  });
});
