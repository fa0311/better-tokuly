import { type common, create, identity, plans, school } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { testI18n } from "../testing/i18n";
import { type DayLine, dayLines, profileDayLines } from "./days";

const reader = {
  i18n: testI18n("ja"),
  today: "2026-12-01",
  myId: "me",
  nameOf: (user: common.UserSummary | undefined) => user?.displayName ?? "",
};
const ME = { id: "me", displayName: "わたし" };
const YUI = { id: "yui", displayName: "ゆい" };

const countdown = (id: string, daysLeft: number, more = {}) =>
  create(plans.CountdownSchema, {
    id,
    owner: ME,
    title: id,
    date: "2026-12-24",
    daysLeft,
    ...more,
  });
const exam = (id: string, more = {}) =>
  create(school.ExamSchema, {
    id,
    name: id,
    startDate: "2026-12-09",
    endDate: "2026-12-11",
    status: school.ExamStatus.UPCOMING,
    daysUntilStart: 8,
    daysLeft: 11,
    ...more,
  });
const anniversary = (id: string, more = {}) =>
  create(plans.AnniversarySchema, {
    id,
    status: plans.AnniversaryStatus.ACTIVE,
    kind: plans.AnniversaryKind.FRIENDSHIP,
    partner: YUI,
    days: 95,
    upcoming: [{ daysLeft: 5, label: { ja: "100日記念日", en: "100 days" } }],
    ...more,
  });

const said = ({ count, state }: DayLine) => state ?? `${count?.lead}${count?.number}${count?.unit}`;

describe("the one list of what is counted down to", () => {
  it("puts countdowns, exams and anniversaries together, nearest first, the days that are over last", () => {
    const lines = dayLines(
      {
        countdowns: [countdown("修学旅行", 20), countdown("文化祭", 0), countdown("ライブ", -3)],
        exams: [
          exam("期末"),
          exam("模試", { status: school.ExamStatus.ONGOING, daysUntilStart: 0, daysLeft: 2 }),
          exam("中間", { status: school.ExamStatus.FINISHED }),
        ],
        anniversaries: [
          anniversary("yui"),
          anniversary("invite", { status: plans.AnniversaryStatus.PENDING }),
        ],
      },
      reader,
    );
    expect(lines.map((line) => [line.path, said(line)])).toEqual([
      ["/plans/anniversaries/invite", "おさそいが来てるよ！"],
      ["/plans/countdowns/文化祭", "今日！"],
      ["/school/exams/模試", "テスト期間中（あと2日）"],
      ["/plans/anniversaries/yui", "あと5日"],
      ["/school/exams/期末", "あと8日"],
      ["/plans/countdowns/修学旅行", "あと20日"],
      ["/plans/countdowns/ライブ", "3日前"],
    ]);
    expect(lines[3]).toMatchObject({
      title: "ゆいと",
      detail: "ともだち記念日 · 95日 · 100日記念日",
    });
  });

  it("says of a countdown whose it is, and who sees one's own", () => {
    const [mine, theirs] = dayLines(
      {
        countdowns: [
          countdown("a", 1, { sharing: plans.CountdownSharing.PROFILE, repeatsYearly: true }),
          countdown("b", 2, { owner: YUI, sharing: plans.CountdownSharing.PROFILE }),
        ],
      },
      reader,
    );
    expect([mine?.marks, mine?.person]).toEqual([["yearly", "pinned"], undefined]);
    expect([theirs?.marks, theirs?.person?.id]).toEqual([[], "yui"]);
  });
});

describe("the one card of a profile", () => {
  const cards = create(identity.ProfileSchema, {
    cards: [
      { kind: "plans.free" },
      {
        kind: "plans.anniversary",
        title: { ja: "カップル" },
        text: { ja: "ゆいさんと51日目" },
        path: "/u/yui",
        data: { anniversary_id: "an", partner_id: "yui", days: "51" },
      },
      {
        kind: "plans.countdown",
        title: { ja: "文化祭" },
        path: "/plans/countdowns/cd",
        data: { countdown_id: "cd", date: "2026-12-13", days_left: "11" },
      },
      {
        kind: "school.exam",
        path: "/school/exams/ex",
        data: { name: "期末", start_date: "2026-11-30", end_date: "2026-12-02" },
      },
    ],
  }).cards;

  it("holds what the owner shows, counted today, each opening the thing itself", () => {
    const lines = profileDayLines(cards, true, reader);
    expect(lines.map((line) => [line.title, said(line), line.path])).toEqual([
      ["期末", "テスト期間中（あと2日）", "/school/exams/ex"],
      ["文化祭", "あと12日", "/plans/countdowns/cd"],
      ["カップル", "51日", "/plans/anniversaries/an"],
    ]);
  });

  it("leads a friend no further than they may go: to the partner, and not into the exam", () => {
    const seen = cards.map((card) => (card.kind === "school.exam" ? { ...card, path: "" } : card));
    const paths = (myId: string) =>
      profileDayLines(seen, false, { ...reader, myId }).map((line) => line.path);
    expect(paths("sota")).toEqual([undefined, "/plans/countdowns/cd", "/u/yui"]);
    // The partner has the counter too.
    expect(paths("yui")[2]).toBe("/plans/anniversaries/an");
  });
});
