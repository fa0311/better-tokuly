import type { common } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { smallLine } from "./view";
import { talkerOf } from "./voices";

describe("the small player's line", () => {
  it("says how the connection is, then that the microphone is open, then who is heard", () => {
    expect(smallLine({ phase: "reconnecting", micOn: true }, true)).toBe("reconnecting");
    expect(smallLine({ phase: "connected", micOn: true }, true)).toBe("micOn");
    expect(smallLine({ phase: "connected", micOn: false }, true)).toBe("talking");
    expect(smallLine({ phase: "connected", micOn: false }, false)).toBe("listening");
  });
});

describe("who talks", () => {
  const voices = {
    speaking: new Set(["me"]),
    open: new Set(["me"]),
    connected: new Set(["me", "aoi"]),
  };
  const user = (id: string) => ({ id }) as common.UserSummary;

  it("is lit while heard, muted where the connection says so, and nothing is said of who only listens", () => {
    expect(talkerOf(user("me"), voices, "me")).toMatchObject({
      you: true,
      speaking: true,
      mic: "on",
    });
    expect(talkerOf(user("aoi"), voices, "me")).toMatchObject({
      you: false,
      speaking: false,
      mic: "off",
    });
    expect(talkerOf(user("rin"), voices, "me").mic).toBeUndefined();
  });
});
