import { describe, expect, it } from "vitest";
import { appUrl } from "../links";
import { friendInviteHref } from "./invite";

describe("an invite's addresses", () => {
  it("are the web page and the app's screen, the code kept to one segment", () => {
    expect(friendInviteHref("aB3x")).toBe("/invite/aB3x");
    expect(appUrl(friendInviteHref("aB3x"))).toBe("tokuly://invite/aB3x");
    expect(friendInviteHref("a/b?c")).toBe("/invite/a%2Fb%3Fc");
  });
});
