import { describe, expect, it } from "vitest";
import {
  groupScopes,
  levelOf,
  type ScopeEntry,
  splitScopes,
  withLevel,
  withScope,
  writesWithoutSpending,
} from "./scopes";

const entry = (scope: string, sensitive = false): ScopeEntry => {
  const [domain = "", power = ""] = scope.split(":");
  return { scope, domain, power, sensitive };
};

const CATALOGUE = [
  entry("geo:read", true),
  entry("geo:write", true),
  entry("identity:read"),
  entry("identity:write"),
  entry("media:read"),
  entry("media:write"),
  entry("notify:read"),
  entry("notify:write"),
  entry("search:read"),
  entry("search:write"),
  entry("feed:read"),
  entry("feed:write"),
  entry("notes:read"),
  entry("notes:write"),
  entry("chat:read"),
  entry("chat:write"),
  entry("social:read"),
  entry("social:write"),
  entry("realtime:read"),
  entry("live:read"),
  entry("live:write"),
  entry("live:broadcast", true),
  entry("wallet:read", true),
  entry("wallet:write", true),
];

describe("groupScopes", () => {
  it("makes one group per domain, in catalogue order, with the levels the domain offers", () => {
    const groups = groupScopes(CATALOGUE);
    expect(groups.map((group) => group.domain)).toEqual([
      "geo",
      "identity",
      "media",
      "notify",
      "search",
      "feed",
      "notes",
      "chat",
      "social",
      "realtime",
      "live",
      "wallet",
    ]);
    expect(groups[0]).toMatchObject({ sensitive: true });
    expect(groups[6]?.write?.scope).toBe("notes:write");
    expect(groups[9]?.write).toBeUndefined();
    // A power with a name of its own is no level, and marks no other scope of its domain.
    expect(groups[10]).toMatchObject({
      read: { scope: "live:read" },
      write: { scope: "live:write" },
      powers: [{ scope: "live:broadcast", sensitive: true }],
      sensitive: false,
    });
    expect(groups[6]?.powers).toEqual([]);
  });
});

describe("levels", () => {
  it("reads the level of a domain from a selection", () => {
    expect(levelOf(["notes:write", "geo:read"], "notes")).toBe("write");
    expect(levelOf(["notes:write", "geo:read"], "geo")).toBe("read");
    expect(levelOf(["notes:write"], "chat")).toBe("none");
  });

  it("keeps one scope per domain when a level changes", () => {
    expect(withLevel(["notes:read", "geo:read"], "notes", "write")).toEqual([
      "geo:read",
      "notes:write",
    ]);
    expect(withLevel(["notes:write", "geo:read"], "notes", "none")).toEqual(["geo:read"]);
  });

  it("chooses a named power apart from the level of its domain", () => {
    expect(levelOf(["live:broadcast"], "live")).toBe("none");
    expect(withLevel(["live:broadcast", "live:write"], "live", "none")).toEqual(["live:broadcast"]);
    expect(withScope(["live:write"], "live:broadcast", true)).toEqual([
      "live:write",
      "live:broadcast",
    ]);
    expect(withScope(["live:write", "live:broadcast"], "live:broadcast", false)).toEqual([
      "live:write",
    ]);
  });
});

describe("writesWithoutSpending", () => {
  it("is true only for a selection that writes without the wallet", () => {
    expect(writesWithoutSpending(["stamp:write"])).toBe(true);
    expect(writesWithoutSpending(["stamp:write", "wallet:write"])).toBe(false);
    expect(writesWithoutSpending(["stamp:read", "wallet:read"])).toBe(false);
    expect(writesWithoutSpending([])).toBe(false);
  });
});

describe("splitScopes", () => {
  it("splits the space-separated lists of the API", () => {
    expect(splitScopes("feed:read geo:read")).toEqual(["feed:read", "geo:read"]);
    expect(splitScopes("")).toEqual([]);
  });
});
