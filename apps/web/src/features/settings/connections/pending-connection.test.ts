// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { connectionOwner, forgetConnection, rememberConnection } from "./pending-connection";

beforeEach(() => window.localStorage.clear());

describe("the account a connection was begun with", () => {
  it("is known by its request", () => {
    rememberConnection("s1", "mio", 1000);
    rememberConnection("s2", "ren", 2000);
    expect(connectionOwner("s1", 3000)).toBe("mio");
    expect(connectionOwner("s2", 3000)).toBe("ren");
    expect(connectionOwner("other", 3000)).toBeUndefined();
  });

  it("is forgotten when the server has forgotten the request", () => {
    rememberConnection("s1", "mio", 1000);
    expect(connectionOwner("s1", 1000 + 10 * 60_000)).toBeUndefined();
  });

  it("is gone once the request is finished, and leaves nothing behind", () => {
    rememberConnection("s1", "mio", 1000);
    rememberConnection("s2", "ren", 2000);
    forgetConnection("s1", 3000);
    expect(connectionOwner("s1", 3000)).toBeUndefined();
    expect(connectionOwner("s2", 3000)).toBe("ren");
    forgetConnection("s2", 3000);
    expect(window.localStorage.length).toBe(0);
  });

  it("is unknown when the storage holds something else", () => {
    window.localStorage.setItem("tokuly.connections.pending", "{");
    expect(connectionOwner("s1")).toBeUndefined();
  });
});
