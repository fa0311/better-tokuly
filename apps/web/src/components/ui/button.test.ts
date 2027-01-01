import { describe, expect, it } from "vitest";
import { buttonLook } from "./button";

describe("buttonLook", () => {
  it("lets the long words of a link as wide as its place take a second line, as a button's do", () => {
    const look = buttonLook({ block: true, size: "lg" }).split(" ");
    expect(look).toContain("whitespace-normal");
    expect(look).not.toContain("whitespace-nowrap");
    expect(look).toContain("h-auto");
    expect(look).not.toContain("h-14");
  });
});
