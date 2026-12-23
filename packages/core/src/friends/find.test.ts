import { create, identity } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { findPeople, friendListView, peopleQuery } from "./find";

describe("peopleQuery", () => {
  it("takes a handle with its @, the full-width one too, and a name as it is", () => {
    expect(peopleQuery(" @haru ")).toBe("haru");
    expect(peopleQuery("＠haru")).toBe("haru");
    expect(peopleQuery("はる のり")).toBe("はる のり");
    expect(peopleQuery("@")).toBe("");
  });
});

describe("findPeople", () => {
  const client = () => {
    throw new Error("not asked");
  };
  const found = create(identity.SearchUsersResponseSchema);
  const kept = (before: string, now: string) =>
    findPeople(client, now).placeholderData(found, { queryKey: ["identity", "search", before] });

  it("asks nothing before something is typed", () => {
    expect(findPeople(client, "").enabled).toBe(false);
  });

  it("keeps the rows while the same name is typed on, never those of another one", () => {
    expect(kept("ha", "haru")).toBe(found);
    expect(kept("haru", "ha")).toBe(found);
    expect(kept("haru", "aoi")).toBeUndefined();
    expect(kept("haru", "")).toBeUndefined();
    expect(kept("", "haru")).toBeUndefined();
  });
});

describe("friendListView", () => {
  it("tells no friends from no match", () => {
    expect(friendListView("", undefined)).toBe("loading");
    expect(friendListView("", [])).toBe("none");
    expect(friendListView(" ", [])).toBe("none");
    expect(friendListView("aoi", [])).toBe("noMatch");
    expect(friendListView("aoi", [1])).toBe("rows");
  });
});
