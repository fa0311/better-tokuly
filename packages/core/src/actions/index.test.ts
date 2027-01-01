import { readFileSync } from "node:fs";
import { create } from "@bufbuild/protobuf";
import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { chat, community, geo, identity, moments, type notes, plans } from "@tokuly/api";
import * as languages from "@tokuly/i18n";
import { SUPPORTED_LANGUAGES } from "@tokuly/i18n/language";
import { describe, expect, it } from "vitest";
import { EMPTY, type EmptyId, emptyOf } from "./empty";
import {
  ABOUT,
  ACTIONS,
  AFTER,
  type Client,
  callAgain,
  chatAdds,
  gatheringOffers,
  messageTo,
  momentThings,
  nextStep,
  noteThings,
  offers,
  roomOfCall,
  roomOnMap,
  type Said,
  SUBJECT_ACTIONS,
  SURFACES,
  type SubjectKind,
  type Subjects,
  type Surface,
} from "./index";
import { leads } from "./samples";

const NOW = Date.UTC(2026, 11, 24, 12);
const HERE = { lat: 35.68, lng: 139.76 };
/** About 90 m and 1.1 km north. */
const CLOSE = { lat: 35.6808, lng: 139.76 };
const FAR = { lat: 35.69, lng: 139.76 };
const { Relationship } = identity;

const at = (point: { lat: number; lng: number }, more: object = {}) =>
  create(geo.FriendLocationSchema, {
    userId: "u1",
    position: point,
    recordedAt: timestampFromMs(NOW - 10_000),
    ...more,
  });

const friend: Subjects["friend"] = { id: "u1", handle: "aoi" };
const said: Said["friend"] = {
  relationship: Relationship.FRIENDS,
  reach: { messages: true, calls: true },
  location: at(HERE),
  own: HERE,
  ghost: create(geo.GetGhostSettingsResponseSchema),
  reel: true,
  now: NOW,
};
const post = (kind: Subjects["post"]["kind"]): Subjects["post"] => ({
  kind,
  id: "p1",
  onMap: true,
  placeId: "s1",
  author: { handle: "aoi" },
});
const TAKES = { messages: true, calls: true };
const viewer = (status: community.MembershipStatus, more: object = {}) =>
  create(community.CommunityViewerSchema, {
    status,
    permissions: [
      community.Permission.POST,
      community.Permission.CREATE_EVENT,
      community.Permission.CREATE_INVITE,
    ],
    ...more,
  });
const PUBLIC = community.CommunityVisibility.PUBLIC;
const MEMBER = viewer(community.MembershipStatus.MEMBER);

/** Each subject with everything it can have, and answers that allow as much as they can. */
const FULL: { [K in SubjectKind]: { subject: Subjects[K]; said: Said[K] } } = {
  friend: { subject: friend, said },
  place: { subject: { id: "s1" }, said: { named: true, shared: true, own: HERE } },
  point: { subject: { ...HERE, name: "駅" }, said: { own: HERE } },
  me: { subject: {}, said: {} },
  start: { subject: {}, said: {} },
  post: { subject: post("note"), said: { mine: false, comments: true, reach: TAKES } },
  plan: {
    subject: { id: "l1", at: HERE },
    said: {
      myRole: plans.PlanRole.GUEST,
      myRsvp: plans.Rsvp.INVITED,
      status: plans.PlanStatus.ACTIVE,
      over: false,
    },
  },
  community: {
    subject: { handle: "cats" },
    said: { viewer: MEMBER, visibility: PUBLIC, posts: true, now: NOW },
  },
  group: {
    subject: { conversationId: "c1" },
    said: { open: true, calls: true, full: false, adds: true, rooms: true },
  },
  gathering: {
    subject: { id: "g1", memberIds: ["u1", "u2"], at: HERE },
    said: { own: HERE, among: false },
  },
  room: { subject: { id: "r1" }, said: { onMap: true } },
  ownPin: { subject: {}, said: {} },
  media: { subject: { file: "/media/a.webp" }, said: { from: "message", mine: false } },
};
const KINDS = Object.keys(SUBJECT_ACTIONS) as SubjectKind[];
const ALL_SURFACES = Object.keys(SURFACES) as Surface[];
const CLIENTS: Client[] = ["web", "app"];

function all<K extends SubjectKind>(
  kind: K,
  surface: Surface,
  client: Client = "web",
  thing: { subject: Subjects[K]; said: Said[K] } = FULL[kind],
) {
  const { front, more, own } = offers(kind, thing.subject, thing.said, { surface, client });
  return { front, more, own, slots: [...front, ...more, ...own] };
}
const friendSlot = (id: string, answers: Partial<Said["friend"]> = {}) =>
  all("friend", "mapCard", "web", { subject: friend, said: { ...said, ...answers } }).slots.find(
    (slot) => slot.id === id,
  );

describe("the actions of each subject", () => {
  it("have one fixed order", () => {
    const order = Object.fromEntries(
      KINDS.map((kind) => [kind, SUBJECT_ACTIONS[kind].map((action) => action.id).join(" ")]),
    );
    expect(order).toEqual({
      friend:
        "message call wayThere react bump buzz knock plan meet hangout reel showOnMap alert star profile share ghost report",
      place: "happened checkIn drop note plan wayThere directions favorite share showOnMap",
      point: "checkIn drop note plan wayThere directions share addPlace showOnMap",
      me: "note story short live moment vlog checkIn drop plan hangout video",
      post: "react answer comments share save showOnMap place author open takeOff delete report",
      start:
        "findFriends findCommunities findPlaces findChannels findVideos readNotes watchShorts watchLive openMap openChat openFriends openQuestions praise missions stampStore bonus buyCoins announcements newChat community addPlace datePoll makeEmoji countdown circle noteList antenna noteChannel askBox prompt space spaceLater term assignment exam studyRoom studyLog makeStamp",
      plan: "joinCommunity join wayThere directions comments share showOnMap",
      community: "joinCommunity thread communityPlan plan invite share report",
      group: "message call plan showOnMap invite party studyRoom",
      gathering: "wayThere react plan showOnMap",
      room: "showOnMap",
      ownPin: "checkIn note plan reel shareLocation ghost",
      media: "keep sendOut",
    });
  });

  it("name each action once per subject, and use every action", () => {
    const used = new Set<string>();
    for (const kind of KINDS) {
      const ids = SUBJECT_ACTIONS[kind].map((action) => action.id);
      expect(new Set(ids).size, kind).toBe(ids.length);
      for (const id of ids) used.add(id);
    }
    expect([...used].sort()).toEqual(Object.keys(ACTIONS).sort());
  });
});

/** The text of an i18next key in one language's strings. */
function textOf(language: string, key: string): unknown {
  const strings: Record<string, object | undefined> = Object(
    (languages as Record<string, unknown>)[language],
  );
  const [namespace = "", path = ""] = key.split(":");
  return path.split(".").reduce<unknown>((at, part) => Object(at)[part], strings[namespace]);
}

describe("words", () => {
  it("name every action, and every reason, in every language", () => {
    const labels = Object.values(ACTIONS).map(({ label }) => label);
    const reasons = readFileSync(new URL("./subjects.ts", import.meta.url), "utf8").match(
      /"(map|errors|chat):[\w.]+"/g,
    );
    expect(reasons?.length).toBeGreaterThan(5);
    const keys = [...labels, ...(reasons ?? []).map((key) => key.slice(1, -1))];
    for (const language of SUPPORTED_LANGUAGES)
      for (const key of keys)
        expect(textOf(language, key), `${language} ${key}`).toEqual(expect.stringMatching(/./));
  });

  it("give no two actions of one subject the same name", () => {
    for (const kind of KINDS) {
      const labels = SUBJECT_ACTIONS[kind].map(({ id }) => textOf("ja", ACTIONS[id].label));
      expect(new Set(labels).size, kind).toBe(labels.length);
    }
  });
});

describe("what waits", () => {
  it("is nothing now: every action has its screen in both apps", () => {
    for (const client of CLIENTS)
      expect(leads(client).filter(({ waits }) => waits !== undefined)).toEqual([]);
  });

  it("is on no surface", () => {
    for (const client of CLIENTS)
      for (const { waits, subject, action } of leads(client)) {
        if (waits === undefined || subject === "post") continue;
        for (const surface of ALL_SURFACES)
          expect(all(subject, surface, client).slots.map((slot) => slot.id)).not.toContain(action);
      }
  });
});

describe("offers", () => {
  it("keeps the subject's order on every surface, with nothing twice", () => {
    for (const kind of KINDS)
      for (const surface of ALL_SURFACES)
        for (const client of CLIENTS) {
          const order = SUBJECT_ACTIONS[kind].map((action) => action.id);
          const { front, more, own, slots } = all(kind, surface, client);
          for (const part of [[...front, ...more], own]) {
            const places = part.map((slot) => order.indexOf(slot.id));
            expect(places, `${kind} ${surface}`).toEqual([...places].sort((a, b) => a - b));
          }
          expect(new Set(slots.map((slot) => slot.id)).size).toBe(slots.length);
        }
  });

  it("puts what is past the front under more, and never one alone", () => {
    for (const kind of KINDS)
      for (const surface of ALL_SURFACES) {
        const { front, more } = all(kind, surface);
        const { front: most, menu } = SURFACES[surface];
        if (menu) {
          // It has a menu anyway: some things are only ever in it.
          expect(front.length, `${kind} ${surface}`).toBeLessThanOrEqual(most);
          expect(front.map((slot) => slot.id).filter((id) => menu.includes(id))).toEqual([]);
          continue;
        }
        expect(more.length, `${kind} ${surface}`).not.toBe(1);
        if (more.length > 0) expect(front.length).toBe(most);
      }
  });

  it("leaves what a viewer never has off every surface", () => {
    const stranger = { ...said, relationship: Relationship.NONE };
    for (const surface of ALL_SURFACES) {
      const ids = all("friend", surface, "web", { subject: friend, said: stranger }).slots.map(
        (slot) => slot.id,
      );
      for (const id of [
        "wayThere",
        "react",
        "bump",
        "buzz",
        "knock",
        "plan",
        "meet",
        "ghost",
        "alert",
        "star",
      ])
        expect(ids, `${id} ${surface}`).not.toContain(id);
    }
  });

  it("leaves out what the app does not have yet", () => {
    expect(all("friend", "mapCard", "app").slots.map((slot) => slot.id)).toEqual([
      "message",
      "call",
      "wayThere",
      "plan",
      "meet",
      "hangout",
      "reel",
      "alert",
      "star",
      "profile",
      "share",
      "report",
      "react",
      "bump",
      "buzz",
      "knock",
      "ghost",
    ]);
  });

  it("keeps a refused slot in its place, and says why", () => {
    const seen = all("friend", "mapCard");
    const unseen = all("friend", "mapCard", "web", {
      subject: friend,
      said: { ...said, location: undefined, own: null },
    });
    expect(unseen.slots.map((slot) => slot.id)).toEqual(seen.slots.map((slot) => slot.id));
    expect(seen.slots.filter((slot) => slot.dimmed)).toEqual([]);
    expect(friendSlot("wayThere", { location: undefined })?.dimmed).toEqual({
      key: "map:rules.trip",
    });
    expect(friendSlot("bump", { location: undefined })?.dimmed).toEqual({
      key: "map:rules.needPrecise",
    });
    const hidden = create(geo.GetGhostSettingsResponseSchema, {
      everyone: { mode: geo.GhostMode.BLURRED },
    });
    expect(friendSlot("wayThere", { ghost: hidden })?.dimmed).toEqual({
      key: "map:rules.hiddenFromThem",
    });
    expect(friendSlot("bump", { ghost: hidden })?.dimmed).toEqual({ key: "map:rules.needPrecise" });
    expect(friendSlot("bump", { own: null })?.dimmed).toEqual({ key: "map:rules.needLocation" });
    expect(friendSlot("meet", { location: undefined })?.dimmed).toEqual({
      key: "map:rules.needPin",
    });
    expect(friendSlot("reel", { reel: false })?.dimmed).toEqual({ key: "map:stories.empty" });
  });

  it("measures each poke by its own radius", () => {
    const close = { location: at(CLOSE) };
    expect(friendSlot("bump", close)?.dimmed?.key).toBe("map:rules.tooFar");
    expect(friendSlot("bump", close)?.dimmed?.distanceMeters).toBeGreaterThan(60);
    expect(friendSlot("buzz", close)?.dimmed).toBeUndefined();
    expect(friendSlot("buzz", { location: at(FAR) })?.dimmed?.key).toBe("map:rules.tooFar");
    expect(friendSlot("knock", { location: undefined })?.dimmed).toBeUndefined();
  });

  it("offers messages and calls as the server says, and is silent about a refusal", () => {
    for (const messages of [true, false])
      for (const calls of [true, false]) {
        const ids = all("friend", "profile", "web", {
          subject: friend,
          said: { ...said, reach: { messages, calls } },
        }).slots.map((slot) => slot.id);
        expect(ids.includes("message")).toBe(messages);
        expect(ids.includes("call")).toBe(calls);
      }
    // Nothing said: the viewer is signed out, or it is they themselves.
    expect(friendSlot("message", { reach: undefined })).toBeUndefined();
    expect(friendSlot("call", { reach: undefined })).toBeUndefined();
  });

  it("lets somebody named inside something else be written to, by their reach alone", () => {
    for (const client of CLIENTS) {
      const to = (reach: Said["friend"]["reach"]) => messageTo(friend, reach, client);
      expect(to({ messages: true, calls: false })).toMatchObject({ id: "message" });
      // Refused, or not said: the same nothing.
      expect(to({ messages: false, calls: false })).toBeUndefined();
      expect(to(undefined)).toBeUndefined();
      expect(messageTo(undefined, { messages: true, calls: true }, client)).toBeUndefined();
    }
    expect(all("friend", "aside").slots.map((slot) => slot.id)).toEqual(["message"]);
  });

  it("keeps the place of what only friends have, dimmed, until the friends are read", () => {
    for (const client of CLIENTS) {
      const slots = (relationship: Said["friend"]["relationship"]) =>
        all("friend", "chatHeader", client, { subject: friend, said: { ...said, relationship } })
          .slots;
      const unread = slots("unknown");
      expect(unread.map(({ id }) => id)).toEqual(slots(Relationship.FRIENDS).map(({ id }) => id));
      const everyones = slots(Relationship.NONE).map(({ id }) => id);
      for (const { id, dimmed } of unread)
        expect(dimmed?.key).toBe(everyones.includes(id) ? undefined : "friends:unread");
    }
  });

  it("keeps a call's place, dimmed, while the server has not said whether it has any", () => {
    const why = "chat:call.toast.unknown";
    expect(friendSlot("call", { reach: { messages: true, calls: "unknown" } })?.dimmed?.key).toBe(
      why,
    );
    const { slots } = all("group", "page", "web", {
      subject: { conversationId: "c1" },
      said: { ...FULL.group.said, calls: "unknown" },
    });
    expect(slots.find((slot) => slot.id === "call")?.dimmed?.key).toBe(why);
  });

  it("calls again only where a call may start, dimmed while nobody knows", () => {
    for (const client of CLIENTS) {
      expect(callAgain("c1", false, client)).toBeUndefined();
      const free = callAgain("c1", true, client);
      expect(free).toMatchObject({ id: "call" });
      expect(free?.dimmed).toBeUndefined();
      expect(callAgain("c1", "unknown", client)?.dimmed).toEqual({
        key: "chat:call.toast.unknown",
      });
    }
  });

  it("puts the same first actions of a friend in front wherever they are met", () => {
    const front = (surface: Surface) => all("friend", surface).front.map((slot) => slot.id);
    expect(front("mapCard").slice(0, 3)).toEqual(["message", "call", "wayThere"]);
    expect(front("profile")).toEqual(["message", "call", "wayThere"]);
    expect(front("chatHeader")).toEqual(["call", "wayThere"]);
    expect(front("row")).toEqual(["message"]);
  });

  it("lets the author take a post off the map and delete it, wherever it is offered", () => {
    const own = (kind: Subjects["post"]["kind"], mine: boolean, whereId?: string) =>
      all("post", "mapCard", "app", {
        subject: post(kind),
        said: { mine, comments: true, whereId },
      })
        .slots.map((slot) => slot.id as string)
        .filter((id) => ["takeOff", "delete", "report", "showOnMap"].includes(id));
    expect(own("note", true, "w1")).toEqual(["takeOff", "delete"]);
    expect(own("note", true)).toEqual(["delete"]);
    // A stream is kept or deleted with its recording.
    expect(own("stream", true, "w1")).toEqual(["takeOff"]);
    expect(own("note", false, "w1")).toEqual(["report"]);
  });

  it("gives a post the actions of its kind", () => {
    const ids = (kind: Subjects["post"]["kind"], mine = false) =>
      all("post", "postRow", "web", {
        subject: post(kind),
        said: { mine, comments: true },
      }).slots.map((slot) => slot.id);
    expect(ids("note")).toContain("answer");
    expect(ids("note")).not.toContain("comments");
    expect(ids("video")).toContain("comments");
    expect(ids("video")).not.toContain("answer");
    expect(ids("moment")).not.toContain("save");
    expect(ids("moment", true)).not.toContain("react");
    expect(ids("note", true)).not.toContain("report");
    // A vlog is answered in comments, lasts a day, and its author may react to it too.
    expect(ids("vlog")).toEqual(expect.arrayContaining(["react", "comments", "showOnMap", "open"]));
    for (const id of ["answer", "save", "delete"]) expect(ids("vlog")).not.toContain(id);
    expect(ids("vlog", true)).toEqual(expect.arrayContaining(["react", "delete"]));
  });

  it("offers to answer a story or a moment only where its author takes messages", () => {
    const ids = (kind: Subjects["post"]["kind"], reach: Said["post"]["reach"]) =>
      all("post", "mapCard", "app", {
        subject: post(kind),
        said: { mine: false, comments: true, reach },
      }).slots.map((slot) => slot.id);
    for (const kind of ["story", "moment"] as const) {
      expect(ids(kind, TAKES)).toContain("answer");
      expect(ids(kind, { messages: false, calls: true })).not.toContain("answer");
      expect(ids(kind, undefined)).not.toContain("answer");
    }
    // A note is answered in the open.
    expect(ids("note", undefined)).toContain("answer");
  });

  it("starts a plan with the friend or the group one talks to, beside what can be sent", () => {
    for (const client of CLIENTS) {
      const paths = (talk: Parameters<typeof chatAdds>[0]) =>
        chatAdds(talk, client).map(({ path }) => path);
      expect(paths({ friend })).toEqual(["/plans/new?invite=u1"]);
      expect(paths({ conversationId: "c1", open: true })).toEqual(["/plans/new?group=c1"]);
      expect(paths({ conversationId: "c1", open: false })).toEqual([]);
    }
  });

  it("asks who is not a member to join where a member answers", () => {
    const ids = (status: community.MembershipStatus) =>
      all("community", "page", "web", {
        subject: { handle: "cats" },
        said: { viewer: viewer(status), visibility: PUBLIC, posts: true, now: NOW },
      }).slots.map((slot) => slot.id);
    expect(ids(community.MembershipStatus.MEMBER)).toEqual([
      "thread",
      "communityPlan",
      "plan",
      "invite",
      "share",
      "report",
    ]);
    expect(ids(community.MembershipStatus.NONE)).toEqual(["share", "report", "joinCommunity"]);
    expect(ids(community.MembershipStatus.BANNED)).toEqual(["share", "report"]);
  });

  it("shares nothing of a hidden community", () => {
    const visibility = community.CommunityVisibility.HIDDEN;
    const ids = [
      all("community", "page", "web", {
        ...FULL.community,
        said: { ...FULL.community.said, visibility },
      }),
      all("plan", "page", "web", {
        ...FULL.plan,
        said: { ...FULL.plan.said, community: { viewer: MEMBER, visibility, now: NOW } },
      }),
    ].map(({ slots }) => slots.map((slot) => slot.id));
    for (const each of ids) expect(each).not.toContain("share");
  });

  it("puts a plan's actions on its page and its cards alike, whoever's it is", () => {
    const { subject, said } = FULL.plan;
    const inCommunity = { viewer: MEMBER, visibility: PUBLIC, now: NOW };
    for (const client of CLIENTS)
      for (const circle of [undefined, inCommunity]) {
        const full = { subject, said: { ...said, community: circle } };
        const plan = {
          page: all("plan", "page", client, full),
          row: all("plan", "row", client, full),
        };
        expect(plan.page.own.map((slot) => slot.id)).toEqual(["join"]);
        const inFront = ["wayThere", "comments", "share", "showOnMap"];
        expect(plan.page.front.map((slot) => slot.id)).toEqual(inFront);
        expect(plan.row.front.map((slot) => slot.id)).toEqual(["join"]);
        expect(plan.row.more.map((slot) => slot.id)).toEqual(inFront);
      }
  });

  it("leads from a plan to the plan on the map, and not first to where a called-off one was to be", () => {
    const { subject, said } = FULL.plan;
    for (const surface of ["page", "mapCard"] as const)
      for (const client of CLIENTS) {
        const ids = (status: plans.PlanStatus) =>
          all("plan", surface, client, { subject, said: { ...said, status } })
            .slots.map(({ id }) => id)
            .filter((id) => id !== "join");
        const on = ids(plans.PlanStatus.ACTIVE);
        const off = ids(plans.PlanStatus.CANCELLED);
        expect(on[0]).toBe("wayThere");
        expect(off).toEqual([...on.slice(1), "wayThere"]);
      }
    const { slots } = all("plan", "page", "web", { subject, said });
    expect(slots.find(({ id }) => id === "showOnMap")?.path).toBe(`/map?plan=${subject.id}`);
  });

  it("asks nobody to join a plan who has answered it: they change their answer", () => {
    const { subject, said } = FULL.plan;
    const label = (myRsvp: plans.Rsvp, surface: Surface, client: Client) =>
      all("plan", surface, client, { subject, said: { ...said, myRsvp } }).front[0]?.label;
    const { UNSPECIFIED, INVITED, GOING, MAYBE, DECLINED, INTERESTED, WAITLISTED } = plans.Rsvp;
    for (const client of CLIENTS)
      for (const surface of ["row", "mapCard"] as const) {
        for (const rsvp of [UNSPECIFIED, INVITED])
          expect(label(rsvp, surface, client)).toBe("common:relation.join.none");
        for (const rsvp of [GOING, MAYBE, DECLINED, INTERESTED, WAITLISTED])
          expect(label(rsvp, surface, client)).toBe("plans:rsvp.change");
      }
  });

  it("lets a community's plan be answered by its members, its host too, and by nobody else", () => {
    const own = (status: community.MembershipStatus, more: Partial<Said["plan"]> = {}) =>
      all("plan", "page", "web", {
        subject: FULL.plan.subject,
        said: {
          ...FULL.plan.said,
          ...more,
          community: { viewer: viewer(status), visibility: PUBLIC, now: NOW },
        },
      }).own.map(({ id, dimmed }) => [id, dimmed?.key]);
    const S = community.MembershipStatus;
    expect(own(S.MEMBER, { myRole: plans.PlanRole.HOST })).toEqual([["join", undefined]]);
    expect(own(S.NONE)).toEqual([["joinCommunity", undefined]]);
    expect(own(S.BANNED)).toEqual([]);
    expect(own(S.MEMBER, { over: true })).toEqual([["join", "errors:PLAN_OVER"]]);
    expect(
      all("plan", "page", "web", {
        subject: FULL.plan.subject,
        said: { ...FULL.plan.said, myRole: plans.PlanRole.HOST },
      }).own,
    ).toEqual([]);
  });

  it("looks a place up in a map app when a plan only has words for it", () => {
    const ids = (where: { at?: typeof HERE; called?: string }) => {
      const slots = all("plan", "page", "web", {
        said: FULL.plan.said,
        subject: { ...FULL.plan.subject, at: undefined, ...where },
      }).slots;
      return slots.map((slot) => slot.id).filter((id) => /wayThere|directions|showOnMap/.test(id));
    };
    expect(ids({ called: "駅前" })).toEqual(["directions"]);
    expect(ids({ called: "駅前", at: HERE })).toEqual(["wayThere", "showOnMap"]);
    expect(ids({})).toEqual([]);
  });

  it("dims asking a community none of whose channels takes the viewer's post", () => {
    const { slots } = all("community", "page", "web", {
      subject: { handle: "cats" },
      said: { ...FULL.community.said, posts: false },
    });
    expect(slots.find((slot) => slot.id === "thread")?.dimmed?.key).toBe(
      "community:channel.moderatorsOnly",
    );
  });

  it("lets a photo or video be kept and sent out only where it was given to the viewer", () => {
    const ids = (from: Said["media"]["from"], mine: boolean) =>
      all("media", "viewer", "app", {
        subject: { file: "/media/a.webp" },
        said: { from, mine },
      }).front.map((slot) => slot.id);
    const both = ["keep", "sendOut"];
    for (const from of ["message", "note"] as const)
      for (const mine of [true, false]) expect(ids(from, mine), from).toEqual(both);
    for (const from of ["story", "moment"] as const) {
      expect(ids(from, true), from).toEqual(both);
      expect(ids(from, false), from).toEqual([]);
    }
    expect(
      all("media", "viewer", "app", {
        subject: { file: undefined },
        said: { from: "note", mine: true },
      }).slots,
    ).toEqual([]);
  });

  it("gives a group what its chat has: a call where there are calls, a plan, the map, inviting until it is full", () => {
    const group = (said: Partial<Said["group"]>) =>
      all("group", "page", "web", {
        subject: { conversationId: "c1" },
        said: { ...FULL.group.said, ...said },
      });
    expect(group({}).front.map((slot) => slot.id)).toEqual(["call", "plan", "showOnMap", "invite"]);
    expect(group({ calls: false }).front.map((slot) => slot.id)).toEqual([
      "plan",
      "showOnMap",
      "invite",
    ]);
    // A watch party and a study room stand with its rooms.
    expect(group({}).own.map((slot) => slot.id)).toEqual(["party", "studyRoom"]);
    expect(group({ rooms: false }).own).toEqual([]);
    expect(group({ open: false }).slots).toEqual([]);
    expect(
      group({ full: true })
        .more.concat(group({ full: true }).front)
        .at(-1)?.dimmed?.key,
    ).toBe("errors:TOO_MANY_MEMBERS");
  });

  it("offers everything one can make in the create sheet, the same in both apps", () => {
    for (const client of CLIENTS) {
      const { front, more } = all("me", "createSheet", client);
      const every = SUBJECT_ACTIONS.me.map(({ id }) => id);
      // A drop is left at a spot of the map: elsewhere there is none to leave it at.
      expect(front.map((slot) => slot.id)).toEqual(every.filter((id) => id !== "drop"));
      expect(front.filter((slot) => slot.dimmed)).toEqual([]);
      expect(more).toEqual([]);
      const onMap = all("me", "createSheet", client, {
        subject: { here: HERE },
        said: {},
      });
      expect(onMap.front.map((slot) => slot.id)).toEqual(every);
    }
  });

  it("dims what cannot be made now, once the server has said so", () => {
    const dimmed = (answers: Said["me"]) =>
      all("me", "createSheet", "web", { subject: {}, said: answers }).slots.flatMap((slot) =>
        slot.dimmed ? [`${slot.id} ${slot.dimmed.key}`] : [],
      );
    const day = create(moments.MomentDaySchema);
    expect(dimmed({ today: { posted: false } })).toEqual(["moment errors:NO_PROMPT_YET"]);
    expect(dimmed({ today: { day, posted: true } })).toEqual(["moment errors:ALREADY_POSTED"]);
    expect(dimmed({ today: { day, posted: false } })).toEqual([]);
  });

  it("starts a plan with what the create sheet was opened on", () => {
    const plan = (subject: Subjects["me"]) =>
      all("me", "createSheet", "web", { subject, said: {} }).slots.find(({ id }) => id === "plan")
        ?.path;
    expect(plan({})).toBe("/plans/new");
    expect(plan({ here: HERE })).toBe("/plans/new?at=35.68%2C139.76");
    expect(plan({ here: { ...HERE, name: "駅", placeId: "s1" } })).toBe("/plans/new?place=s1");
    expect(plan({ friend: { id: "u1", handle: "aoi" } })).toBe("/plans/new?invite=u1");
    expect(plan({ group: "c1" })).toBe("/plans/new?group=c1");
    expect(plan({ community: "cats" })).toBe("/plans/new?community=cats");
  });

  describe("at a place and at a point of the map", () => {
    const place = (said: Said["place"] = {}, client: Client = "web") =>
      all("place", "mapCard", client, { subject: { id: "s1" }, said });
    const ids = (slots: readonly { id: string }[]) => slots.map((slot) => slot.id);

    it("are all in front, the same in both apps", () => {
      for (const client of CLIENTS) {
        const { front, more, own } = place({}, client);
        expect(ids(front)).toEqual([
          "checkIn",
          "drop",
          "note",
          "plan",
          "wayThere",
          "directions",
          "favorite",
          "share",
        ]);
        expect(more).toEqual([]);
        expect(ids(own)).toEqual(["happened"]);
        expect(ids(all("point", "mapCard", client).slots)).toEqual([
          "checkIn",
          "drop",
          "note",
          "plan",
          "wayThere",
          "directions",
          "share",
          "addPlace",
        ]);
      }
    });

    it("are the same on a place's page as on its sheet", () => {
      for (const client of CLIENTS)
        for (const said of [{}, { mine: true, shared: false }, { named: false }, { own: null }]) {
          const page = all("place", "placePage", client, { subject: { id: "s1" }, said });
          const sheet = place(said, client);
          expect(page.front).toEqual(sheet.front);
          expect(page.more).toEqual(sheet.more);
          expect(ids(page.own)).toEqual(["happened", "showOnMap"]);
        }
    });

    it("name no place to others that may not be, and share none that nobody else sees", () => {
      const hidden = ids(place({ named: false }).slots);
      expect(hidden).not.toContain("plan");
      expect(hidden).not.toContain("note");
      expect(ids(place({ shared: false }).slots)).not.toContain("share");
    });

    it("make a favorite of what is not the viewer's own, and say what is one", () => {
      const favorite = (said: Said["place"]) =>
        place(said).slots.find(({ id }) => id === "favorite");
      expect(favorite({ mine: true })).toBeUndefined();
      expect(favorite({ favorite: false })?.on).toBe(false);
      expect(favorite({ favorite: true })?.on).toBe(true);
    });

    it("keep in their place, dimmed, what needs the viewer's own position", () => {
      const dimmed = (slots: readonly { id: string; dimmed?: object }[]) =>
        ids(slots.filter((slot) => slot.dimmed));
      expect(ids(place({ own: null }).slots)).toEqual(ids(place({ own: HERE }).slots));
      expect(dimmed(place({ own: null }).slots)).toEqual(["wayThere"]);
      expect(dimmed(place({ own: HERE }).slots)).toEqual([]);
      const point = all("point", "mapCard", "app", { subject: HERE, said: { own: null } });
      expect(dimmed(point.slots)).toEqual(["wayThere"]);
      expect(point.slots.find(({ id }) => id === "wayThere")?.dimmed).toEqual({
        key: "map:rules.needLocation",
      });
    });
  });

  it("dims a member's actions while they are timed out", () => {
    const { slots } = all("community", "page", "web", {
      subject: { handle: "cats" },
      said: {
        viewer: viewer(community.MembershipStatus.MEMBER, {
          timeoutUntil: timestampFromMs(NOW + 1000),
        }),
        visibility: PUBLIC,
        posts: true,
        now: NOW,
      },
    });
    expect(slots.find((slot) => slot.id === "thread")?.dimmed).toEqual({ key: "errors:TIMED_OUT" });
  });
});

describe("friends in one spot", () => {
  const gathering = (more: object = {}) =>
    create(geo.GatheringSchema, {
      id: "g1",
      center: HERE,
      placeName: "駅",
      members: ["me", "u1", "u2"].map((id) => ({ user: { id } })),
      ...more,
    });
  const slot = (id: string, thing = gathering(), own: typeof HERE | null = HERE, me = "other") =>
    gatheringOffers(thing, me, own, "app").front.find((candidate) => candidate.id === id);

  it("start a plan with everyone else there, and the spot", () => {
    expect(slot("plan", gathering(), HERE, "me")?.path).toBe(
      "/plans/new?invite=u1%2Cu2&at=35.68%2C139.76&name=%E9%A7%85",
    );
  });

  it("are at nobody's home as far as a plan or a trip tells others", () => {
    const home = gathering({ atPrivatePlace: true });
    expect(slot("plan", home, HERE, "me")?.path).toBe("/plans/new?invite=u1%2Cu2");
    expect(slot("wayThere", home)).toBeUndefined();
  });

  it("are to go to for who is not there, from somewhere known", () => {
    expect(slot("wayThere")).not.toHaveProperty("dimmed");
    expect(slot("wayThere", gathering(), null)?.dimmed?.key).toBe("map:rules.needLocation");
    expect(slot("wayThere", gathering(), HERE, "me")?.dimmed?.key).toBe("map:gathering.youAreHere");
  });
});

describe("next steps", () => {
  const ALL = { ...AFTER, ...ABOUT };

  it("are actions the thing has", () => {
    for (const [what, steps] of Object.entries(ALL))
      for (const { subject, action } of steps)
        expect(
          SUBJECT_ACTIONS[subject].map(({ id }) => id),
          `${what}: ${subject}`,
        ).toContain(action);
  });

  it("lead a notification about a person to them on the map", () => {
    expect(nextStep(ABOUT["social.buzz"], { friend }, "web")?.path).toBe("/map?friend=u1");
    expect(nextStep(ABOUT["geo.sos"], { friend: { ...friend, sosId: "x1" } }, "web")?.path).toBe(
      "/map?friend=u1&sos=x1",
    );
  });

  it("show a check-in where it was made", () => {
    for (const client of CLIENTS) {
      expect(nextStep(AFTER.checkedIn, { place: { id: "s1" } }, client)?.path).toBe(
        "/map?place=s1",
      );
      expect(nextStep(AFTER.checkedIn, { point: HERE }, client)?.path).toBe(
        "/map?at=35.68%2C139.76",
      );
    }
  });

  it("fall back to what the thing at hand has", () => {
    // A moment the server put on the map leads there; a note to the place it was tagged with.
    const moment = { id: "p1", where: { point: HERE } } as moments.Moment;
    const note = { id: "p1", place: { placeId: "", location: HERE } } as unknown as notes.Note;
    for (const client of CLIENTS) {
      expect(nextStep(AFTER.momentPosted, momentThings(moment), client)?.path).toBe(
        "/map?post=moment%3Ap1",
      );
      expect(nextStep(AFTER.notePosted, noteThings(note), client)?.path).toBe(
        "/map?at=35.68%2C139.76",
      );
      expect(nextStep(AFTER.notePosted, { post: post("note") }, client)?.path).toBe(
        "/map?post=note%3Ap1",
      );
      expect(nextStep(AFTER.notePosted, noteThings({ id: "p1" } as notes.Note), client)?.path).toBe(
        "/notes/p1",
      );
      expect(
        nextStep(AFTER.momentPosted, momentThings({ id: "p1" } as moments.Moment), client)?.path,
      ).toBe("/moments/p1");
      expect(nextStep(AFTER.storyPosted, { post: post("story") }, client)?.path).toBe(
        "/stories/p1",
      );
      expect(nextStep(AFTER.shortPosted, { post: post("short") }, client)?.path).toBe("/shorts/p1");
    }
    expect(nextStep(AFTER.planMade, { plan: { id: "l1" } }, "web")?.id).toBe("share");
    expect(nextStep(AFTER.planMade, { plan: { id: "l1", at: HERE } }, "app")?.id).toBe("wayThere");
  });

  it("write to a new friend who takes messages, and else show them on the map", () => {
    for (const client of CLIENTS) {
      const step = (reach?: { messages: boolean; calls: boolean }) =>
        nextStep(AFTER.friendAccepted, { friend, reach }, client);
      expect(step({ messages: true, calls: false })?.id).toBe("message");
      expect(step({ messages: false, calls: true })?.path).toBe("/map?friend=u1");
      // The server did not say: nothing is offered that it may refuse.
      expect(step()?.path).toBe("/map?friend=u1");
    }
  });

  it("call people to a stream on air, and lead to its recording where there is one", () => {
    expect(nextStep(AFTER.wentLive, { post: post("stream") }, "app")?.id).toBe("share");
    expect(nextStep(AFTER.liveEnded, {}, "web")).toBeUndefined();
    expect(nextStep(AFTER.liveEnded, { post: post("video") }, "web")?.path).toBe("/watch/p1");
  });
});

describe("empty pages", () => {
  const ENTRIES = Object.keys(EMPTY).map((id) => [id, emptyOf(id as EmptyId)] as const);

  it("say what will be there, in every language", () => {
    for (const [id, { title, body }] of ENTRIES)
      for (const language of SUPPORTED_LANGUAGES)
        for (const key of body ? [title, body] : [title])
          expect(textOf(language, key), `${id} ${language} ${key}`).toEqual(
            // Whole sentences: nothing in them is filled in.
            expect.stringMatching(/^[^{}]+$/),
          );
  });

  it("each have one action, which both apps have for whoever starts out", () => {
    const things = { me: {}, start: {}, community: { handle: "cats" } };
    for (const [id, { fill }] of ENTRIES)
      for (const client of CLIENTS)
        expect(nextStep([fill], things, client)?.id, `${id} ${client}`).toBe(fill.action);
  });

  it("use everything there is to start with", () => {
    const used = new Set(
      ENTRIES.flatMap(([, { fill }]) => (fill.subject === "start" ? [fill.action] : [])),
    );
    expect([...used].sort()).toEqual(SUBJECT_ACTIONS.start.map(({ id }) => id).sort());
  });
});

describe("a room and a call", () => {
  const { JOINED, RINGING } = chat.CallParticipantState;
  const call = (...people: [id: string, state: chat.CallParticipantState][]) =>
    create(chat.CallSchema, {
      id: "k1",
      participants: people.map(([id, state]) => ({ user: { id }, state })),
    });

  it("lead to the map, and say why not while nobody in them is on it", () => {
    for (const client of CLIENTS) {
      expect(roomOnMap({ id: "r1" }, true, client)).toMatchObject([
        { id: "showOnMap", path: "/map?room=r1" },
      ]);
      expect(roomOnMap({ id: "r1" }, true, client)[0]?.dimmed).toBeUndefined();
      expect(roomOnMap({ id: "r1" }, false, client)).toMatchObject([
        { id: "showOnMap", dimmed: { key: "map:rules.needPin" } },
      ]);
    }
  });

  it("are whoever is connected: of a call between two, the other one", () => {
    const joined = call(["me", JOINED], ["aoi", JOINED], ["ren", RINGING]);
    expect(roomOfCall(joined, false, "me")).toEqual({
      room: { id: "k1", friendId: undefined },
      people: ["aoi"],
    });
    const { room } = roomOfCall(joined, true, "me");
    expect(roomOnMap(room, true, "web")[0]?.path).toBe("/map?friend=aoi");
    // Before they answer it is about them already; who was only rung in a group is not in its call.
    const ringing = create(chat.CallSchema, {
      id: "k1",
      participants: [{ user: { id: "me" } }, { user: { id: "aoi" } }],
    });
    expect(roomOfCall(ringing, true, "me").people).toEqual(["aoi"]);
    expect(roomOfCall(ringing, false, "me").people).toEqual([]);
    expect(roomOfCall(undefined, true, "me").people).toEqual([]);
  });
});
