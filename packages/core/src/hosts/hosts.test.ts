import { describe, expect, it } from "vitest";
import {
  emailSpelling,
  ownAccount,
  ownAddress,
  ownName,
  shortAddress,
  shownAccount,
  shownAddress,
  shownName,
  siteName,
} from ".";
import shared from "./cases.json";

const WIRE = "xn--y8j6b9ett.xn--w8j2f.com";
const wire = (name: string) => new URL(`https://${name}`).hostname;

describe("the names both sides are tested with (backend/crates/core/src/host.rs)", () => {
  it.each(shared.shown.map((c) => [c.name, c.shown] as const))("%s: %s", (name, shown) => {
    expect(shownName(wire(name))).toBe(shown ? name : wire(name));
    expect(ownName(wire(name))).toBe(name);
  });
});

describe("a host as a person reads it", () => {
  it("keeps the port, and leaves ASCII names and addresses alone", () => {
    expect(ownName(`${WIRE}:8443`)).toBe("とくりー.ゆき.com:8443");
    for (const same of ["localhost:3000", "127.0.0.1:80", "[::1]:80", "tokuly.example", ""])
      expect([ownName(same), shownName(same)]).toEqual([same, same]);
  });

  it("names the site of an address", () => {
    expect(siteName(`https://www.${WIRE}./a`)).toBe("とくりー.ゆき.com");
    expect(siteName("https://bаnk.example/a")).toBe("xn--bnk-6cd.example");
    expect(siteName("nope")).toBe("");
  });
});

describe("an address as a person reads it", () => {
  it("reads the same whichever spelling was typed", () => {
    for (const url of [`https://${WIRE}/a?b#c`, "https://とくりー.ゆき.com/a?b#c"]) {
      expect(shownAddress(url)).toBe("https://とくりー.ゆき.com/a?b#c");
      expect(shortAddress(url)).toBe("とくりー.ゆき.com/a?b#c");
    }
    expect(shortAddress("http://www.example.com/")).toBe("example.com");
    expect(shortAddress("HTTPS://Example.com:8080/A/")).toBe("example.com:8080/A");
  });

  it("never lets a look-alike or a name before an @ pass for another site", () => {
    expect(shortAddress("https://bаnk.example/login")).toBe("xn--bnk-6cd.example/login");
    expect(shortAddress("https://bank.example@evil.example/")).toBe("evil.example");
  });

  it("shows this server's own name in its alphabet", () => {
    expect(ownAddress(`https://${WIRE}/u/mei`)).toBe("https://とくりー.ゆき.com/u/mei");
    expect(ownAddress(`https://${WIRE}`)).toBe("https://とくりー.ゆき.com");
    expect(ownAddress("not an address")).toBe("not an address");
  });
});

describe("an account as a person reads it", () => {
  it("has its host in its own alphabet, and a look-alike as it is", () => {
    expect(shownAccount("@yuki@xn--w8j2f.example")).toBe("@yuki@ゆき.example");
    expect(shownAccount("yuki@xn--w8j2f.example")).toBe("yuki@ゆき.example");
    expect(shownAccount("@yuki@xn--bnk-6cd.example")).toBe("@yuki@xn--bnk-6cd.example");
    expect(ownAccount("@yuki@xn--y8j6b9ett.xn--w8j2f.example:8443")).toBe(
      "@yuki@とくりー.ゆき.example:8443",
    );
  });

  it("has one spelling as an email address, whichever way it is typed", () => {
    for (const typed of [
      "Mei@とくりー.ゆき.com",
      "mei@とくりー。ゆき。ｃｏｍ",
      `mei@${WIRE.toUpperCase()}.`,
    ]) {
      expect(emailSpelling(typed)).toBe(`mei@${WIRE}`);
    }
    for (const none of ["mei", "mei@", "@ゆき.com", "mei@127.0.0.1", "mei@1", "mei@ゆき.com/x"]) {
      expect(emailSpelling(none)).toBeNull();
    }
  });

  it("leaves a handle, nothing and what stands before the host alone", () => {
    expect(shownAccount("")).toBe("");
    expect(shownAccount("yuki")).toBe("yuki");
    expect(shownAccount("xn--w8j2f@a.example")).toBe("xn--w8j2f@a.example");
  });
});
