import { describe, expect, it } from "vitest";
import { smallLine } from "./view";

describe("the small player's line", () => {
  it("says how the connection is, then that the microphone is open, then who is heard", () => {
    expect(smallLine({ phase: "reconnecting", micOn: true }, true)).toBe("reconnecting");
    expect(smallLine({ phase: "connected", micOn: true }, true)).toBe("micOn");
    expect(smallLine({ phase: "connected", micOn: false }, true)).toBe("talking");
    expect(smallLine({ phase: "connected", micOn: false }, false)).toBe("listening");
  });
});
