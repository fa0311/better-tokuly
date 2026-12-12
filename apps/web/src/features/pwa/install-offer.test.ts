import { describe, expect, it } from "vitest";
import { installOffer } from "./install-offer";

describe("installOffer", () => {
  it("offers the app and the home screen side by side when both are there", () => {
    expect(installOffer("https://play.example/app", true, false)).toEqual({
      app: true,
      home: "prompt",
    });
    expect(installOffer("https://apps.example/app", false, true)).toEqual({
      app: true,
      home: "guide",
    });
  });

  it("offers what there is when only one is", () => {
    expect(installOffer("https://play.example/app", false, false)).toEqual({
      app: true,
      home: null,
    });
    expect(installOffer(null, true, false)).toEqual({ app: false, home: "prompt" });
    expect(installOffer(null, false, false)).toEqual({ app: false, home: null });
  });
});
