import { common, create, fromDate, plans } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { testI18n } from "../testing/i18n";
import {
  canInvite,
  checkInOpen,
  EMPTY_FORM,
  formFromPlan,
  PLAN_MAX_LENGTH_DAYS,
  type PlanFormValue,
  participantActions,
  planPhase,
  planStartRange,
  planTimeText,
  timeProblem,
  toCreateRequest,
  toPlanPlace,
  toUpdateRequest,
  untilText,
  wayToPlan,
  withEndTime,
} from "./plan";

const TOKYO = "Asia/Tokyo";
const i18n = testI18n("ja");

const form = (value: Partial<PlanFormValue>): PlanFormValue => ({
  ...EMPTY_FORM,
  title: "カラオケ",
  ...value,
});

const timed = (startIso: string, endIso?: string) =>
  create(plans.PlanTimeSchema, {
    start: { case: "startAt", value: fromDate(new Date(startIso)) },
    end: endIso ? { case: "endAt", value: fromDate(new Date(endIso)) } : { case: undefined },
    timeZone: TOKYO,
  });

describe("the plan form", () => {
  it("starts as far back as the server takes it", () => {
    expect(planStartRange("2026-11-27")).toEqual({ min: "2026-10-27" });
    expect(PLAN_MAX_LENGTH_DAYS).toBe(31);
  });

  it("says what is wrong with the time", () => {
    expect(timeProblem(form({ when: "date" }), TOKYO)).toBe("date");
    expect(timeProblem(form({ when: "time", date: "2026-12-24", time: "7pm" }), TOKYO)).toBe(
      "time",
    );
    expect(
      timeProblem(
        form({ when: "time", date: "2026-12-24", time: "18:00", hasEnd: true, endTime: "17:00" }),
        TOKYO,
      ),
    ).toBe("end");
    expect(
      timeProblem(
        form({ when: "date", date: "2026-12-24", hasEnd: true, endDate: "2026-12-24" }),
        TOKYO,
      ),
    ).toBeNull();
    expect(timeProblem(form({}), TOKYO)).toBeNull();
  });

  it("wants a timed plan to end after it starts, as the server does", () => {
    const at = (time: string, endTime: string, date = "2026-12-24", zone = TOKYO) =>
      timeProblem(form({ when: "time", date, time, hasEnd: true, endTime }), zone);
    expect(at("18:00", "18:00")).toBe("end");
    expect(at("18:00", "18:05")).toBeNull();
    // 02:00 and 02:30 are skipped in Los Angeles that night: read with the offset before the
    // jump (RFC 5545), they are 03:00 and 03:30, half an hour apart.
    expect(at("02:00", "02:30", "2026-03-08", "America/Los_Angeles")).toBeNull();
    expect(at("02:30", "03:00", "2026-03-08", "America/Los_Angeles")).toBe("end");
    expect(
      timeProblem(
        form({
          when: "time",
          date: "2026-12-24",
          time: "00:00",
          hasEnd: true,
          endDate: "2027-01-24",
          endTime: "00:00",
        }),
        TOKYO,
      ),
    ).toBeNull();
    expect(
      timeProblem(
        form({
          when: "time",
          date: "2026-12-24",
          time: "00:00",
          hasEnd: true,
          endDate: "2027-01-24",
          endTime: "00:05",
        }),
        TOKYO,
      ),
    ).toBe("end");
  });

  it("limits a day-only plan to the server's 31-day maximum length", () => {
    expect(
      timeProblem(
        form({ when: "date", date: "2026-12-24", hasEnd: true, endDate: "2027-01-24" }),
        TOKYO,
      ),
    ).toBeNull();
    expect(
      timeProblem(
        form({ when: "date", date: "2026-12-24", hasEnd: true, endDate: "2027-01-25" }),
        TOKYO,
      ),
    ).toBe("end");
  });

  it("takes an end time earlier than the start as the next day: a night out past midnight", () => {
    const night = form({ when: "time", date: "2026-12-24", time: "22:00", hasEnd: true });
    const late = withEndTime(night, "01:00");
    expect(late).toMatchObject({ endDate: "2026-12-25", endTime: "01:00" });
    expect(timeProblem(late, TOKYO)).toBeNull();
    // Later the same day stays that day; an end day already after the start is kept.
    expect(withEndTime(night, "23:30")).toMatchObject({ endDate: "" });
    expect(withEndTime(late, "23:30")).toMatchObject({ endDate: "2026-12-25" });
    const picked = { ...night, endDate: "2026-12-26" };
    expect(withEndTime(picked, "01:00")).toMatchObject({ endDate: "2026-12-26" });
  });

  it("sends a day and a time as the instant the zone means, naming the zone", () => {
    const request = toCreateRequest(
      form({ when: "time", date: "2026-12-24", time: "18:00" }),
      TOKYO,
    );
    expect(request.time?.start?.case).toBe("startAt");
    expect(request.time?.timeZone).toBe(TOKYO);
    const time = create(plans.PlanTimeSchema, request.time);
    expect(time.start.case === "startAt" && time.start.value.seconds).toBe(
      BigInt(Date.parse("2026-12-24T09:00:00Z") / 1000),
    );
    expect(toCreateRequest(form({}), TOKYO).time).toBeUndefined();
  });

  it("leaves the time and the place out of an update that did not change them", () => {
    const plan = create(plans.PlanSchema, {
      id: "p1",
      title: "カラオケ",
      time: timed("2026-12-24T09:00:00Z"),
      place: { name: "駅前" },
    });
    const before = formFromPlan(plan, TOKYO);
    expect(before).toMatchObject({ when: "time", date: "2026-12-24", time: "18:00" });
    const renamed = toUpdateRequest("p1", before, { ...before, title: "カラオケ！" }, TOKYO);
    expect(renamed.time).toBeUndefined();
    expect(renamed.place).toBeUndefined();
    const moved = toUpdateRequest("p1", before, { ...before, time: "19:00" }, TOKYO);
    expect(moved.time).toBeDefined();
  });

  it("sends only what changed, so a co-host's edit at the same time is not undone", () => {
    const plan = create(plans.PlanSchema, {
      id: "p1",
      title: "カラオケ",
      capacity: 6,
      remindMinutesBefore: 30,
      time: timed("2026-12-24T09:00:00Z"),
    });
    const before = formFromPlan(plan, TOKYO);
    expect(toUpdateRequest("p1", before, { ...before, title: " カラオケ！ " }, TOKYO)).toEqual({
      planId: "p1",
      title: "カラオケ！",
    });
    expect(toUpdateRequest("p1", before, { ...before, capacity: "" }, TOKYO)).toEqual({
      planId: "p1",
      capacity: 0,
    });
    expect(toUpdateRequest("p1", before, before, TOKYO)).toEqual({ planId: "p1" });
  });
});

describe("the time of a plan in words", () => {
  const now = new Date("2026-11-22T03:00:00Z");

  it("reads the day and the time on the zone's clock", () => {
    expect(
      planTimeText(i18n, timed("2026-12-24T09:00:00Z", "2026-12-24T12:00:00Z"), TOKYO, now),
    ).toBe("12月24日(木) 18:00〜21:00");
    expect(planTimeText(i18n, undefined, TOKYO, now)).toBe("日にち未定");
  });

  it("counts the days until it on the zone's calendar", () => {
    // 23:30 on the 22nd in Tokyo: a plan at 00:30 is tomorrow there.
    const late = new Date("2026-11-22T14:30:00Z");
    expect(untilText(i18n, timed("2026-11-22T15:30:00Z"), TOKYO, late)).toBe("あした");
    expect(untilText(i18n, timed("2026-11-22T15:30:00Z"), "UTC", late)).toBe("今日");
    expect(untilText(i18n, timed("2026-11-20T15:30:00Z"), TOKYO, late)).toBeUndefined();
  });
});

describe("who may invite", () => {
  const plan = (myRole: plans.PlanRole, myRsvp: plans.Rsvp, guestsCanInvite = true) =>
    create(plans.PlanSchema, {
      status: plans.PlanStatus.ACTIVE,
      myRole,
      myRsvp,
      guestsCanInvite,
      myRights: { run: myRole !== plans.PlanRole.GUEST },
    });

  it("is the hosts, and guests who have not said no while the plan lets them", () => {
    expect(canInvite(plan(plans.PlanRole.HOST, plans.Rsvp.GOING, false))).toBe(true);
    expect(canInvite(plan(plans.PlanRole.GUEST, plans.Rsvp.MAYBE))).toBe(true);
    expect(canInvite(plan(plans.PlanRole.GUEST, plans.Rsvp.INVITED))).toBe(true);
    expect(canInvite(plan(plans.PlanRole.GUEST, plans.Rsvp.GOING, false))).toBe(false);
  });

  it("is not a guest who declined (the server refuses them)", () => {
    expect(canInvite(plan(plans.PlanRole.GUEST, plans.Rsvp.DECLINED))).toBe(false);
  });
});

describe("a community's plan", () => {
  const circle = { id: "c1", handle: "cats", name: "ねこ" };

  it("is sent as the community's, asking nobody by name", () => {
    const yui = create(common.UserSummarySchema, { id: "yui" });
    expect(toCreateRequest(form({ circle, invitees: [yui] }), TOKYO)).toMatchObject({
      communityId: "c1",
      inviteeIds: [],
    });
    expect(toCreateRequest(form({ invitees: [yui] }), TOKYO)).toMatchObject({
      communityId: "",
      inviteeIds: ["yui"],
    });
  });

  it("invites nobody, whoever runs it, and nobody asks who is on their way", () => {
    const plan = create(plans.PlanSchema, {
      status: plans.PlanStatus.ACTIVE,
      community: circle,
      myRole: plans.PlanRole.HOST,
      myRsvp: plans.Rsvp.GOING,
      guestsCanInvite: true,
      place: { name: "駅前", location: { lat: 35, lng: 139 } },
      myRights: { run: true },
    });
    expect(canInvite(plan)).toBe(false);
    expect(wayToPlan(plan)?.planId).toBeUndefined();
    const { community: _, ...amongFriends } = plan;
    expect(wayToPlan(amongFriends as plans.Plan)?.planId).toBe(plan.id);
  });
});

describe("where a plan is", () => {
  const at = { lat: 35, lng: 139 };
  const place = {
    placeName: "図書室",
    picked: { name: "図書室", placeId: "p1", location: at },
    pin: at,
    pinning: true,
  };

  it("keeps a chosen place only while its name and its pin stay", () => {
    const sent = (value: Partial<PlanFormValue>) => toPlanPlace(form({ ...place, ...value }));
    expect(sent({})).toMatchObject({ placeId: "p1", location: at });
    const moved = { lat: 36, lng: 139 };
    expect(sent({ pin: moved })).toMatchObject({ placeId: "", location: moved });
    expect(sent({ pinning: false })).toMatchObject({ placeId: "", location: undefined });
    expect(sent({ placeName: "屋上" })).toMatchObject({ placeId: "", location: at });
    expect(sent({ placeName: "" })).toMatchObject({ name: "", location: undefined });
  });

  it("is an address to join at for one online, and says so when that changes", () => {
    const online = form({ ...place, online: true, onlineUrl: " https://example.com/r " });
    expect(toCreateRequest(online, TOKYO)).toMatchObject({
      online: true,
      onlineUrl: "https://example.com/r",
      place: undefined,
    });
    expect(toUpdateRequest("p", online, { ...online, online: false }, TOKYO)).toMatchObject({
      online: false,
      onlineUrl: "",
      place: { name: "図書室" },
    });
    expect(toUpdateRequest("p", form(place), form({ ...place, title: "別" }), TOKYO)).toEqual({
      planId: "p",
      title: "別",
      coverAssetId: undefined,
    });
  });

  it("has a cover set, taken off, or left as it was", () => {
    const cover = (value: PlanFormValue["cover"]) =>
      toUpdateRequest("p", form({}), form({ cover: value }), TOKYO).coverAssetId;
    expect(cover(undefined)).toBeUndefined();
    expect(cover(null)).toBe("");
    expect(cover({ assetId: "a1", preview: "" })).toBe("a1");
  });
});

describe("a plan's time", () => {
  const plan = (time?: plans.PlanTime, more: object = {}) =>
    create(plans.PlanSchema, { status: plans.PlanStatus.ACTIVE, time, ...more });
  const party = timed("2026-12-24T10:00:00Z", "2026-12-24T12:00:00Z");
  const on = (iso: string) => new Date(iso);
  const day = create(plans.PlanTimeSchema, {
    start: { case: "startDate", value: "2026-12-24" },
    timeZone: TOKYO,
  });

  it("knows the phase", () => {
    expect(planPhase(plan(), TOKYO)).toBeUndefined();
    expect(planPhase(plan(party), TOKYO, on("2026-12-24T09:00:00Z"))).toBe("upcoming");
    expect(planPhase(plan(party), TOKYO, on("2026-12-24T11:00:00Z"))).toBe("running");
    expect(planPhase(plan(party, { over: true }), TOKYO)).toBe("over");
    expect(planPhase(plan(day), TOKYO, on("2026-12-23T14:59:00Z"))).toBe("upcoming");
    expect(planPhase(plan(day), TOKYO, on("2026-12-23T15:00:00Z"))).toBe("running");
  });

  it("opens check-in an hour before and closes it six hours after", () => {
    const open = (time: plans.PlanTime | undefined, iso: string, more: object = {}) =>
      checkInOpen(plan(time, more), TOKYO, on(iso));
    expect(open(party, "2026-12-24T08:30:00Z")).toBe(false);
    expect(open(party, "2026-12-24T09:30:00Z")).toBe(true);
    expect(open(party, "2026-12-24T17:30:00Z")).toBe(true);
    expect(open(party, "2026-12-24T18:30:00Z")).toBe(false);
    // One that gives no end lasts three hours, as the server takes it.
    expect(open(timed("2026-12-24T10:00:00Z"), "2026-12-24T18:30:00Z")).toBe(true);
    expect(open(day, "2026-12-23T14:30:00Z")).toBe(true);
    expect(open(day, "2026-12-24T21:30:00Z")).toBe(false);
    expect(open(undefined, "2026-12-24T11:00:00Z")).toBe(false);
    expect(open(party, "2026-12-24T11:00:00Z", { status: plans.PlanStatus.CANCELLED })).toBe(false);
  });
});

describe("what a host can do about someone in the plan", () => {
  const { HOST, CO_HOST, GUEST } = plans.PlanRole;
  const of = (myRole: plans.PlanRole, role: plans.PlanRole, status = plans.PlanStatus.ACTIVE) =>
    participantActions(
      create(plans.PlanSchema, { status, myRole }),
      create(plans.PlanParticipantSchema, { user: { id: "b" }, role }),
      "a",
    );

  it("is the host's to give, and a co-host takes out guests only", () => {
    expect(of(HOST, GUEST)).toEqual(["makeCoHost", "handOver", "remove"]);
    expect(of(HOST, CO_HOST)).toEqual(["makeGuest", "handOver", "remove"]);
    expect(of(CO_HOST, GUEST)).toEqual(["remove"]);
    expect(of(CO_HOST, CO_HOST)).toEqual([]);
    expect(of(CO_HOST, HOST)).toEqual([]);
    expect(of(GUEST, GUEST)).toEqual([]);
    expect(of(HOST, GUEST, plans.PlanStatus.CANCELLED)).toEqual([]);
  });
});
