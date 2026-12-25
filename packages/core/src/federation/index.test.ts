import { federation } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  followStateText,
  hostOfAddress,
  isRemoteAddress,
  normalizeAddress,
  policyKey,
  typedAccount,
} from "./index";

describe("addresses of the fediverse", () => {
  it("are a name and a host, the first @ optional", () => {
    for (const address of ["@bob@m.example", "bob@m.example", " @Bob_1@social.example:8443 "]) {
      expect(isRemoteAddress(address)).toBe(true);
    }
    for (const text of [
      "bob",
      "@bob",
      "@bob@",
      "@b ob@m.example",
      "#tag",
      "https://m.example/@bob",
    ]) {
      expect(isRemoteAddress(text)).toBe(false);
    }
  });

  it("are written with the first @", () => {
    expect(normalizeAddress(" bob@m.example ")).toBe("@bob@m.example");
    expect(normalizeAddress("@bob@m.example")).toBe("@bob@m.example");
  });

  it("may be on a server under a Japanese name, and are sent as the wire has it", () => {
    for (const typed of [
      "yuki@とくりー.ゆき.example",
      "@yuki@とくりー。ゆき。example",
      "@yuki@XN--Y8J6B9ETT.xn--w8j2f.example.",
    ]) {
      expect(isRemoteAddress(typed)).toBe(true);
      expect(normalizeAddress(typed)).toBe("@yuki@xn--y8j6b9ett.xn--w8j2f.example");
    }
    expect(isRemoteAddress("@yuki@ゆき.example/users/yuki")).toBe(false);
  });
});

describe("the follow button", () => {
  it("says where the caller stands", () => {
    expect(followStateText(undefined)).toBe("account.follow");
    expect(followStateText(federation.RemoteFollowState.PENDING)).toBe("account.pending");
    expect(followStateText(federation.RemoteFollowState.FOLLOWING)).toBe("account.following");
  });
});

describe("servers", () => {
  it("are the host of an address", () => {
    expect(hostOfAddress("@bob@m.example")).toBe("m.example");
    expect(hostOfAddress("bob@m.example:8443")).toBe("m.example:8443");
    expect(hostOfAddress("bob")).toBe("");
  });

  it("have a policy named in the strings", () => {
    expect(policyKey(undefined)).toBe("none");
    expect(policyKey(federation.InstancePolicy.SUSPEND)).toBe("suspend");
  });
});

describe("typedAccount", () => {
  it("is an address as the wire has it, or what else was typed", () => {
    expect(typedAccount(" yuki@とくりー.ゆき.example ")).toBe(
      "@yuki@xn--y8j6b9ett.xn--w8j2f.example",
    );
    expect(typedAccount(" https://m.example/@yuki ")).toBe("https://m.example/@yuki");
  });
});
