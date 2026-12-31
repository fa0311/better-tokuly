import { create } from "@bufbuild/protobuf";
import { common, fromDate, spaces } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  inTheirPlaces,
  mergeSpace,
  minutesOf,
  parseTags,
  whyOver,
  withoutParticipant,
  withParticipant,
  withPresence,
} from "./model";

const Role = spaces.SpaceRole;
const user = (id: string) => create(common.UserSummarySchema, { id, handle: id, displayName: id });
const participant = (id: string, role: spaces.SpaceRole, joined = 0) =>
  create(spaces.SpaceParticipantSchema, {
    user: user(id),
    role,
    joinedAt: fromDate(new Date(joined)),
  });

function room(fields: Omit<Partial<spaces.Space>, "$typeName"> = {}): spaces.Space {
  return create(spaces.SpaceSchema, {
    id: "s1",
    state: spaces.SpaceState.LIVE,
    host: user("host"),
    stage: [participant("host", Role.HOST)],
    viewer: create(spaces.SpaceViewerSchema, { inside: true, role: Role.LISTENER }),
    ...fields,
  });
}

describe("tags", () => {
  it("takes what people type: hashes, commas, Japanese separators, repeats", () => {
    expect(parseTags("#部活, ゲーム  雑談、＃部活 ")).toEqual(["部活", "ゲーム", "雑談"]);
    expect(parseTags("   ")).toEqual([]);
  });
});

describe("the audience while it is looked at", () => {
  const ids = (people: spaces.SpaceParticipant[]) => people.map((entry) => entry.user?.id);
  const people = (...names: string[]) => names.map((name) => participant(name, Role.LISTENER));

  it("keeps everybody in their place when a hand comes first, and has who comes in at its end", () => {
    expect(ids(inTheirPlaces(people("mio", "ren", "aoi"), ["aoi", "mio"]))).toEqual([
      "aoi",
      "mio",
      "ren",
    ]);
  });

  it("is in the server's order the first time", () => {
    expect(ids(inTheirPlaces(people("mio", "aoi"), []))).toEqual(["mio", "aoi"]);
  });
});

describe("why a room is over", () => {
  it("tells one called off before it began from one the host ended", () => {
    const endReason = spaces.SpaceEndReason.HOST_ENDED;
    expect(whyOver(room({ state: spaces.SpaceState.CANCELLED, endReason }))).toBe("cancelled");
    expect(whyOver(room({ state: spaces.SpaceState.ENDED, endReason }))).toBe("hostEnded");
  });
});

describe("the stage", () => {
  it("a listener who comes up joins the stage after the host; the viewer's own role follows", () => {
    const next = withParticipant(room(), participant("me", Role.SPEAKER, 5), "me");
    expect(next.stage.map((entry) => entry.user?.id)).toEqual(["host", "me"]);
    expect(next.viewer?.role).toBe(Role.SPEAKER);
    expect(next.viewer?.stageInvited).toBe(false);
  });

  it("co-hosts sit before speakers, and stepping down leaves the stage", () => {
    let next = withParticipant(room(), participant("a", Role.SPEAKER, 1), "me");
    next = withParticipant(next, participant("b", Role.COHOST, 2), "me");
    expect(next.stage.map((entry) => entry.user?.id)).toEqual(["host", "b", "a"]);
    next = withParticipant(next, participant("a", Role.LISTENER, 1), "me");
    expect(next.stage.map((entry) => entry.user?.id)).toEqual(["host", "b"]);
  });

  it("leaving takes the person off the stage, and the viewer outside", () => {
    const staged = withParticipant(room(), participant("me", Role.SPEAKER), "me");
    const next = withoutParticipant(staged, "me", "me");
    expect(next.stage).toHaveLength(1);
    expect(next.viewer?.inside).toBe(false);
  });

  it("a pushed room keeps the viewer's relation, demoting a speaker the stage no longer lists", () => {
    const loaded = withParticipant(room(), participant("me", Role.SPEAKER), "me");
    const merged = mergeSpace(loaded, room({ viewer: undefined }), "me");
    expect(merged.viewer?.role).toBe(Role.LISTENER);
    expect(merged.viewer?.inside).toBe(true);
    const ended = mergeSpace(
      loaded,
      room({ state: spaces.SpaceState.ENDED, viewer: undefined }),
      "me",
    );
    expect(ended.viewer?.inside).toBe(false);
  });

  it("counts whole minutes, at least one", () => {
    const started = fromDate(new Date(1_000_000));
    expect(minutesOf(room({ startedAt: started, endedAt: fromDate(new Date(1_010_000)) }))).toBe(1);
    expect(
      minutesOf(
        room({ startedAt: started, endedAt: fromDate(new Date(1_000_000 + 150 * 60_000)) }),
      ),
    ).toBe(150);
  });
});

describe("the room of a group", () => {
  const room = create(spaces.GroupRoomSchema, { groupId: "g1", inside: [{ user: user("first") }] });
  const presence = (id: string, inside: boolean) =>
    create(spaces.GroupRoomPresenceSchema, { groupId: "g1", user: user(id), inside });
  const ids = (after: spaces.GroupRoom) => after.inside.map((person) => person.user?.id);

  it("has whoever came in after those inside, once, until they leave", () => {
    const both = withPresence(room, presence("me", true), undefined);
    expect(ids(both)).toEqual(["first", "me"]);
    expect(withPresence(both, presence("me", true), undefined)).toBe(both);
    expect(ids(withPresence(both, presence("first", false), undefined))).toEqual(["me"]);
  });
});
