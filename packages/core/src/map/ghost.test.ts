import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { create, geo, social } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { ghostForEveryone, ghostRows, nextGhostEnd } from "./ghost";

const { PRECISE, BLURRED, FROZEN } = geo.GhostMode;
const NOW = 1_000_000;
const HOUR = 3_600_000;
const settings = create(geo.GetGhostSettingsResponseSchema, {
  everyone: { mode: BLURRED, until: timestampFromMs(NOW + HOUR) },
  overrides: {
    aoi: { mode: FROZEN, until: timestampFromMs(NOW + 2 * HOUR) },
    ren: { mode: PRECISE },
  },
});
const friend = (id: string, displayName: string, nickname = "") =>
  create(social.FriendSchema, { user: { id, handle: `${id}_h`, displayName }, nickname });
const friends = [friend("ren", "Ren"), friend("mio", "Mio"), friend("aoi", "Aoi", "Chan")];
const nameOf = ({ nickname, user }: social.Friend) => nickname || (user?.displayName ?? "");

describe("ghost mode", () => {
  it("is shown for everyone without the exceptions", () => {
    expect(ghostForEveryone(settings, NOW)).toEqual({ mode: BLURRED, until: NOW + HOUR });
    expect(ghostForEveryone(settings, NOW + HOUR + 1).mode).toBe(PRECISE);
    expect(ghostForEveryone(undefined, NOW)).toEqual({ mode: PRECISE, until: 0 });
  });

  it("has a row per friend, by name, that says who is an exception and until when", () => {
    const rows = ghostRows(friends, settings, NOW, "", nameOf);
    expect(rows.map(({ name, mode, exception, until }) => [name, mode, exception, until])).toEqual([
      ["Chan", FROZEN, true, NOW + 2 * HOUR],
      ["Mio", BLURRED, false, 0],
      ["Ren", PRECISE, true, 0],
    ]);
  });

  it("finds a friend by name or handle", () => {
    const found = (search: string) =>
      ghostRows(friends, settings, NOW, search, nameOf).map(({ userId }) => userId);
    expect(found(" chan ")).toEqual(["aoi"]);
    expect(found("REN_H")).toEqual(["ren"]);
    expect(found("nobody")).toEqual([]);
  });

  it("changes next when the first timed rule ends", () => {
    expect(nextGhostEnd(settings, NOW)).toBe(NOW + HOUR);
    expect(nextGhostEnd(settings, NOW + HOUR)).toBe(NOW + 2 * HOUR);
    expect(nextGhostEnd(settings, NOW + 2 * HOUR)).toBe(0);
    expect(nextGhostEnd(undefined, NOW)).toBe(0);
  });
});
