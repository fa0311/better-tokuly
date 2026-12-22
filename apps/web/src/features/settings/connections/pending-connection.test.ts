// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { connectionOwner, rememberConnection } from "./pending-connection";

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

  it("is unknown when the storage holds something else", () => {
    window.localStorage.setItem("tokuly.connections.pending", "{");
    expect(connectionOwner("s1")).toBeUndefined();
  });
});
