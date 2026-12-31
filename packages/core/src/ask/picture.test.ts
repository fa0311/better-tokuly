import { describe, expect, it } from "vitest";
import { editedPicture } from "./picture";

describe("the picture of an edited answer", () => {
  it("stays, goes or is another one", () => {
    expect(editedPicture("a", "a")).toBeUndefined();
    expect(editedPicture(undefined, undefined)).toBeUndefined();
    expect(editedPicture("a", undefined)).toBe("");
    expect(editedPicture("a", "b")).toBe("b");
    expect(editedPicture(undefined, "b")).toBe("b");
  });
});
