import { describe, expect, it } from "vitest";
import { typedCode, typedDigits } from "./typed";

describe("what a field for digits keeps", () => {
  it("full-width digits too, and nothing that is no digit", () => {
    expect(typedDigits("１２a3 4,5")).toBe("12345");
    expect(typedDigits("１,２００円")).toBe("1200");
    expect(typedDigits("ー")).toBe("");
  });

  it("of a code its space as well, and no more than a code has", () => {
    expect(typedCode("１２３ ４５６７")).toBe("123 456");
    expect(typedCode("12-34x")).toBe("1234");
  });
});
