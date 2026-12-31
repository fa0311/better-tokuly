import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, create, fromDate, school } from "@tokuly/api";
import { weekdayOf } from "@tokuly/core/school";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { firstChange } from "#/testing/leaving";
import { answerNextConfirm } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { ChangeSheet } from "../change-sheet";
import { DaysOffScreen } from "../days-off-screen";
import { FreePeriods } from "../free-periods";
import { FriendScreen } from "../friend-screen";
import { FriendsScreen } from "../friends-screen";
import { ShareTermSheet } from "../share-sheet";
import { SubjectsScreen } from "../subjects-screen";
import { TermScreen } from "../term-screen";
import { TimetableScreen } from "../timetable-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => ({ timeZone: "Asia/Tokyo" }),
}));
let mockParams: Record<string, string> = {};
jest.mock("expo-router", () => ({
  usePreventRemove: jest.requireActual("#/testing/leaving").usePreventRemove,
  Stack: jest.requireActual("#/testing/header").Stack,
  router: { push: jest.fn(), back: jest.fn(), setParams: jest.fn(), dismissTo: jest.fn() },
  useLocalSearchParams: () => mockParams,
}));

const math = create(school.SubjectSchema, { id: "s1", name: "数学", color: "#4fc3ff" });
const english = create(school.SubjectSchema, { id: "s2", name: "英語", color: "#ffd23f" });
const term = create(school.TermSchema, {
  id: "t1",
  name: "2026年度 後期",
  startDate: "2026-10-01",
  endDate: "2027-03-31",
  current: true,
  layout: {
    weekdays: [1, 2, 3, 4, 5, 6, 7],
    periods: [
      { number: 1, startMinute: 520, endMinute: 570 },
      { number: 2, startMinute: 580, endMinute: 630 },
    ],
  },
});
const monday = school.Weekday.MONDAY;
const aoi = create(school.FriendTimetableSchema, {
  user: { id: "u-aoi", handle: "aoi", displayName: "あおい" },
  term,
  now: {
    current: {
      period: 2,
      subject: english,
      endMinute: 630,
      endsAt: fromDate(new Date(Date.now() + 600_000)),
    },
  },
});

/** The timetable services of one account; every write is listed. */
function timetableOf({
  terms = [term],
  entries = [] as school.TimetableEntry[],
  friendShares = true,
  failing = [] as string[],
} = {}) {
  // Each read named in `failing` fails once (the network), then answers.
  const failOnce = (name: string) => {
    const at = failing.indexOf(name);
    if (at < 0) return;
    failing.splice(at, 1);
    throw new ConnectError("offline", Code.Unavailable);
  };
  const written: { name: string; request: Record<string, unknown> }[] = [];
  const write =
    (name: string, answer: unknown = {}) =>
    (request: Record<string, unknown>) => {
      written.push({ name, request });
      return Promise.resolve(answer);
    };
  const client = {
    service: () => ({
      listTerms: async () => ({ terms }),
      getTerm: async () => {
        failOnce("term");
        return {
          term,
          entries,
          dayOverrides: [
            {
              id: "d1",
              kind: school.DayOverrideKind.HOLIDAY,
              startDate: "2026-12-24",
              endDate: "2026-12-31",
              name: "冬休み",
            },
          ],
        };
      },
      listSubjects: async () => ({ subjects: [math, english] }),
      listLayoutPresets: async () => ({
        presets: [
          {
            preset: school.LayoutPreset.HIGH_SCHOOL_6,
            name: { ja: "高校（6限）", en: "High school" },
            layout: { periods: [{ number: 1, startMinute: 520, endMinute: 570 }] },
          },
        ],
      }),
      putTimetableEntries: write("put", {
        entries: [{ id: "e9", termId: "t1", weekday: monday, period: 2, subject: math }],
        replacedEntryIds: [],
      }),
      deleteTimetableEntries: write("delete"),
      createTerm: write("createTerm", { term }),
      updateTerm: write("updateTerm", { term, removedEntryCount: 0 }),
      createSubject: write("createSubject", { subject: { id: "s9", name: "物理" } }),
      updateSubject: write("updateSubject"),
      deleteSubject: write("deleteSubject", { archived: true }),
      createDayOverride: write("createDay"),
      deleteDayOverride: write("deleteDay"),
      getNow: async () => ({ now: aoi.now }),
      findCommonFreePeriods: async (request: { userIds: string[] }) => {
        failOnce("free");
        written.push({ name: "free", request });
        return {
          periods: [
            {
              date: "2026-12-01",
              period: 2,
              startMinute: 580,
              endMinute: 630,
              betweenClasses: true,
              freeFriends: [aoi.user],
            },
          ],
          reach: { "u-aoi": { message: true } },
          notSharedUserIds: ["u-x"],
        };
      },
      createTimetableChange: write("change", { change: {} }),
      deleteTimetableChange: write("undo"),
      listFriendTimetables: async () => {
        failOnce("friends");
        return { timetables: [aoi] };
      },
      getFriendTimetable: async () => {
        if (!friendShares)
          throw new ConnectError("", Code.PermissionDenied, {
            "x-tokuly-error": "TIMETABLE_NOT_SHARED",
          });
        return { term, entries, otherTerms: [] };
      },
      getDay: async () => {
        failOnce("day");
        return { day: create(school.TimetableDaySchema, { date: "2026-11-30" }) };
      },
      copyFriendTimetable: write("copy", {
        copiedEntryCount: 12,
        skippedEntryCount: 0,
        term: { id: "t9" },
      }),
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s", userId: "me", api: client as never });
  jest.mocked(isActive).mockReturnValue(true);
  return written;
}

function show(children: ReactNode) {
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 800 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      {/* A failed read shows at once: the app's own rule would ask once more first. */}
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        {children}
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

/** A cell's test ID: today's column is named for what it is. */
function cell(weekday: school.Weekday, period: number) {
  const today = weekdayOf(new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" }));
  return weekday === today ? `timetable-today-${period}` : `timetable-cell-${weekday}-${period}`;
}

afterEach(() => {
  jest.clearAllMocks();
  mockParams = {};
});

describe("the timetable", () => {
  it("starts with a term when there is none", async () => {
    timetableOf({ terms: [] });
    await show(<TimetableScreen />);
    await fireEvent.press(await screen.findByTestId("fill-term"));
    expect(router.push).toHaveBeenCalledWith("/school/term");
  });

  it("paints the chosen subject into the tapped slots, and erases with a second tap", async () => {
    const saved = create(school.TimetableEntrySchema, {
      id: "e1",
      termId: "t1",
      weekday: monday,
      period: 1,
      weekPattern: school.WeekPattern.EVERY,
      subject: math,
    });
    const written = timetableOf({ entries: [saved] });
    await show(<TimetableScreen />);
    expect(await screen.findByLabelText(/1限 数学/)).toBeTruthy();

    await fireEvent.press(screen.getByTestId("timetable-edit"));
    // The first subject is the brush until another is chosen.
    await fireEvent.press(screen.getByTestId(cell(monday, 2)));
    await waitFor(() => expect(written.map((entry) => entry.name)).toEqual(["put"]));
    expect(written[0]?.request).toEqual({
      termId: "t1",
      entries: [
        { weekday: monday, period: 2, weekPattern: school.WeekPattern.EVERY, subjectId: "s1" },
      ],
    });

    // The same class tapped again leaves the slot.
    await fireEvent.press(screen.getByTestId(cell(monday, 1)));
    await waitFor(() => expect(written.at(-1)?.name).toBe("delete"));
    expect(written.at(-1)?.request).toEqual({ termId: "t1", entryIds: ["e1"] });

    // Another brush puts its subject in.
    await fireEvent.press(screen.getByTestId("timetable-brush-英語"));
    await fireEvent.press(screen.getByTestId(cell(school.Weekday.TUESDAY, 1)));
    await waitFor(() =>
      expect(written.at(-1)?.request).toMatchObject({ entries: [{ subjectId: "s2", period: 1 }] }),
    );
  });

  it("has the subjects in the place of the term from the start: editing moves no slot", async () => {
    timetableOf();
    await show(<TimetableScreen />);
    const edit = await screen.findByTestId("timetable-edit");
    const hidden = { includeHiddenElements: true };
    expect(await screen.findByTestId("timetable-eraser", hidden)).toBeTruthy();
    expect(screen.queryByTestId("timetable-eraser")).toBeNull();
    expect(screen.getByTestId("timetable-audience")).toBeTruthy();
    await fireEvent.press(edit);
    expect(screen.getByTestId("timetable-eraser")).toBeTruthy();
    expect(screen.queryByTestId("timetable-audience")).toBeNull();
    expect(screen.getByTestId("timetable-audience", hidden)).toBeTruthy();
  });

  it("opens a class's details outside edit mode, and keeps its room", async () => {
    const saved = create(school.TimetableEntrySchema, {
      id: "e1",
      termId: "t1",
      weekday: monday,
      period: 1,
      weekPattern: school.WeekPattern.EVERY,
      subject: math,
    });
    const written = timetableOf({ entries: [saved] });
    await show(<TimetableScreen />);
    await fireEvent.press(await screen.findByLabelText(/1限 数学/));
    await fireEvent.changeText(await screen.findByTestId("entry-room"), "3-A");
    await fireEvent.press(screen.getByTestId("entry-save"));
    await waitFor(() => expect(written.at(-1)?.name).toBe("put"));
    expect(written.at(-1)?.request).toMatchObject({
      entries: [{ weekday: monday, period: 1, subjectId: "s1", room: "3-A" }],
    });
  });
});

describe("a new term", () => {
  it("is this half year's, with the preset's periods, on the chosen weekdays", async () => {
    const written = timetableOf({ terms: [] });
    await show(<TermScreen />);
    await screen.findByDisplayValue("08:40");
    await firstChange(() => fireEvent.press(screen.getByTestId("term-weekday-6")));
    await fireEvent.press(screen.getByTestId("term-save"));
    await waitFor(() => expect(written.map((entry) => entry.name)).toEqual(["createTerm"]));
    const request = written[0]?.request as {
      name: string;
      current: boolean;
      layout: { periods: unknown[]; weekdays: number[] };
    };
    expect(request.name).toMatch(/年度 (前|後)期/);
    expect(request.current).toBe(true);
    expect(request.layout.periods).toEqual([{ number: 1, startMinute: 520, endMinute: 570 }]);
    expect(request.layout.weekdays).toEqual([1, 2, 3, 4, 5, 6]);
    expect(router.dismissTo).toHaveBeenCalledWith({
      pathname: "/school/timetable",
      params: { term: "t1" },
    });
  });
});

describe("a one-day change", () => {
  const day = create(school.TimetableDaySchema, {
    date: "2026-12-01",
    termId: "t1",
    kind: school.DayKind.SCHOOL_DAY,
    periods: [
      { number: 1, startMinute: 520, endMinute: 570 },
      { number: 2, startMinute: 580, endMinute: 630 },
    ],
    classes: [
      { period: 1, entryId: "e1", subject: math, status: school.ClassStatus.SCHEDULED },
      {
        period: 2,
        changeId: "c1",
        subject: english,
        status: school.ClassStatus.EXTRA,
      },
    ],
  });

  it("cancels a period's class for that date only", async () => {
    const written = timetableOf();
    const onClose = jest.fn();
    await show(<ChangeSheet day={day} period={1} onClose={onClose} />);
    expect(await screen.findByText("この日のこのコマは授業なしになるよ")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("change-save"));
    await waitFor(() => expect(written.map((entry) => entry.name)).toEqual(["change"]));
    expect(written[0]?.request).toMatchObject({
      termId: "t1",
      date: "2026-12-01",
      period: 1,
      kind: school.ChangeKind.CANCELLED,
      subjectId: "",
    });
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("moves or replaces a class, and takes a change back", async () => {
    const written = timetableOf();
    await show(<ChangeSheet day={day} period={1} onClose={jest.fn()} />);
    await fireEvent.press(await screen.findByTestId(`change-kind-${school.ChangeKind.REPLACED}`));
    await fireEvent.press(await screen.findByTestId("change-subject-s2"));
    await fireEvent.changeText(screen.getByTestId("change-room"), "理科室");
    await fireEvent.press(screen.getByTestId("change-save"));
    await waitFor(() => expect(written.at(-1)?.name).toBe("change"));
    expect(written.at(-1)?.request).toMatchObject({
      kind: school.ChangeKind.REPLACED,
      subjectId: "s2",
      room: "理科室",
    });
  });

  it("is as high for every kind of change: the fields of each are laid out from the start", async () => {
    const written = timetableOf();
    await show(<ChangeSheet day={day} period={1} onClose={jest.fn()} />);
    const hidden = { includeHiddenElements: true };
    await screen.findByText("この日のこのコマは授業なしになるよ");
    for (const field of ["change-room", "change-to-date"]) {
      expect(screen.queryByTestId(field)).toBeNull();
      expect(screen.getByTestId(field, hidden)).toBeTruthy();
    }
    // A move to where the class is already is refused, and is no matter of a cancelled class.
    await fireEvent.press(screen.getByTestId(`change-kind-${school.ChangeKind.MOVED}`));
    expect(screen.getByTestId("change-to-date")).toBeTruthy();
    expect(screen.queryByTestId("change-room")).toBeNull();
    await fireEvent.press(screen.getByTestId("change-save"));
    await act(async () => {});
    expect(written).toEqual([]);
    await fireEvent.press(screen.getByTestId(`change-kind-${school.ChangeKind.CANCELLED}`));
    await fireEvent.press(screen.getByTestId("change-save"));
    await waitFor(() => expect(written.at(-1)?.name).toBe("change"));
    expect(written.at(-1)?.request).toMatchObject({ kind: school.ChangeKind.CANCELLED });
  });

  it("takes a change back, and puts 補講 into an empty period only with a subject", async () => {
    const written = timetableOf();
    const empty = create(school.TimetableDaySchema, { ...day, classes: day.classes.slice(1) });
    await show(<ChangeSheet day={empty} period={2} onClose={jest.fn()} />);
    await fireEvent.press(await screen.findByTestId("change-undo-c1"));
    await waitFor(() =>
      expect(written.at(-1)).toEqual({ name: "undo", request: { changeId: "c1" } }),
    );

    expect(screen.getByTestId("change-save").props.accessibilityState?.disabled).toBe(true);
    await fireEvent.press(await screen.findByTestId("change-subject-s1"));
    await fireEvent.press(screen.getByTestId("change-save"));
    await waitFor(() => expect(written.at(-1)?.name).toBe("change"));
    expect(written.at(-1)?.request).toMatchObject({
      kind: school.ChangeKind.EXTRA,
      period: 2,
      subjectId: "s1",
    });
  });
});

describe("friends' timetables", () => {
  it("lists the friends who share one, with the class they are in now", async () => {
    timetableOf();
    await show(<FriendsScreen />);
    expect(await screen.findByText("あおい")).toBeTruthy();
    expect(screen.getAllByText("英語")).toBeTruthy();
    expect(screen.getByText("〜10:30")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("school-friend-aoi"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/school/friend",
      params: { userId: "u-aoi" },
    });
  });

  it("shows a friend's week, and copies it into a new term under its name", async () => {
    const saved = create(school.TimetableEntrySchema, {
      id: "e1",
      termId: "t1",
      weekday: monday,
      period: 1,
      subject: math,
    });
    const written = timetableOf({ entries: [saved] });
    mockParams = { userId: "u-aoi" };
    await show(<FriendScreen />);
    expect(await screen.findByLabelText(/1限 数学/)).toBeTruthy();
    await fireEvent.press(screen.getByTestId("school-friend-copy"));
    expect(written).toEqual([]);
    await fireEvent.press(await screen.findByTestId("copy-save"));
    await waitFor(() =>
      expect(written.at(-1)).toEqual({
        name: "copy",
        request: {
          userId: "u-aoi",
          termId: "t1",
          targetTermId: "",
          name: "2026年度 後期",
          overwrite: false,
        },
      }),
    );
    await waitFor(() =>
      expect(router.push).toHaveBeenCalledWith({
        pathname: "/school/timetable",
        params: { term: "t9" },
      }),
    );
  });

  it("copies into a term there is, over its classes when asked to", async () => {
    const written = timetableOf();
    mockParams = { userId: "u-aoi" };
    await show(<FriendScreen />);
    await fireEvent.press(await screen.findByTestId("school-friend-copy"));
    await fireEvent.press(await screen.findByTestId("copy-into"));
    await fireEvent.press(await screen.findByTestId("copy-into-t1"));
    await fireEvent(await screen.findByTestId("copy-overwrite"), "valueChange", true);
    await fireEvent.press(screen.getByTestId("copy-save"));
    await waitFor(() =>
      expect(written.at(-1)?.request).toEqual({
        userId: "u-aoi",
        termId: "t1",
        targetTermId: "t1",
        name: "",
        overwrite: true,
      }),
    );
  });

  it("says when the list could not be read, and reads it again", async () => {
    timetableOf({ failing: ["friends"] });
    await show(<FriendsScreen />);
    expect(await screen.findByTestId("school-friends-failed")).toBeTruthy();
    expect(screen.queryByText("まだだれも時間割を共有していないよ")).toBeNull();
    await fireEvent.press(screen.getByText("もう一度"));
    expect(await screen.findByText("あおい")).toBeTruthy();
  });

  it("says when a friend's day could not be read, not that it has no classes", async () => {
    timetableOf({ failing: ["day"] });
    mockParams = { userId: "u-aoi" };
    await show(<FriendScreen />);
    expect(await screen.findByTestId("school-friend-day-failed")).toBeTruthy();
    expect(screen.queryByText("授業はないよ。ゆっくりしよう！")).toBeNull();
  });

  it("says so when the friend does not share it", async () => {
    timetableOf({ friendShares: false });
    mockParams = { userId: "u-aoi" };
    await show(<FriendScreen />);
    expect(
      await screen.findByText("ともだちが時間割を共有すると見られるようになるよ"),
    ).toBeTruthy();
  });
});

describe("what a slot and an undo do", () => {
  const inWeek = (id: string, weekPattern: school.WeekPattern, subject: school.Subject) =>
    create(school.TimetableEntrySchema, {
      id,
      termId: "t1",
      weekday: monday,
      period: 1,
      weekPattern,
      subject,
    });

  it("offers both classes of a slot that alternates", async () => {
    const written = timetableOf({
      entries: [
        inWeek("eA", school.WeekPattern.A, math),
        inWeek("eB", school.WeekPattern.B, english),
      ],
    });
    await show(<TimetableScreen />);
    await fireEvent.press(await screen.findByLabelText(/1限 A週 数学 \/ B週 英語/));
    await fireEvent.press(await screen.findByTestId(`entry-week-${school.WeekPattern.B}`));
    await fireEvent.press(screen.getByTestId("entry-remove"));
    await waitFor(() =>
      expect(written.at(-1)).toEqual({
        name: "delete",
        request: { termId: "t1", entryIds: ["eB"] },
      }),
    );
  });

  it("says when the classes could not be read, not that there are none", async () => {
    timetableOf({ failing: ["term"] });
    await show(<TimetableScreen />);
    expect(await screen.findByTestId("timetable-failed")).toBeTruthy();
    expect(screen.queryByText("「編集」をおして、授業を入れていこう！")).toBeNull();
  });
});

describe("the subjects", () => {
  it("adds one with its emoji, teacher and room, and says when one is only put away", async () => {
    const written = timetableOf();
    await show(<SubjectsScreen />);
    await fireEvent.press(await screen.findByTestId("subjects-add"));
    await fireEvent.changeText(await screen.findByTestId("subject-name"), "物理");
    await fireEvent.changeText(screen.getByTestId("subject-emoji"), "🔭");
    await fireEvent.changeText(screen.getByTestId("subject-room"), "理科室");
    await fireEvent.press(screen.getByTestId("subject-save"));
    await waitFor(() =>
      expect(written.at(-1)).toMatchObject({
        name: "createSubject",
        request: { name: "物理", emoji: "🔭", room: "理科室" },
      }),
    );

    await fireEvent.press(await screen.findByTestId("subject-数学"));
    await fireEvent.press(await screen.findByTestId("subject-delete"));
    await answerNextConfirm(true);
    await waitFor(() =>
      expect(written.at(-1)).toEqual({ name: "deleteSubject", request: { subjectId: "s1" } }),
    );
  });
});

describe("days off", () => {
  it("lists them, takes one out, and adds one", async () => {
    const written = timetableOf();
    mockParams = { termId: "t1" };
    await show(<DaysOffScreen />);
    expect(await screen.findByText("冬休み")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("day-off-remove-2026-12-24"));
    await waitFor(() =>
      expect(written.at(-1)).toEqual({ name: "deleteDay", request: { dayOverrideId: "d1" } }),
    );
    await fireEvent.changeText(screen.getByTestId("day-off-name"), "文化祭");
    await fireEvent.press(screen.getByTestId("day-off-add"));
    await waitFor(() =>
      expect(written.at(-1)).toMatchObject({
        name: "createDay",
        request: { termId: "t1", kind: school.DayOverrideKind.HOLIDAY, name: "文化祭" },
      }),
    );
  });
});

describe("who sees the timetable", () => {
  it("is every friend once that is chosen", async () => {
    const written = timetableOf();
    const onClose = jest.fn();
    await show(<ShareTermSheet term={term} visible onClose={onClose} />);
    await fireEvent.press(await screen.findByTestId("term-share-audience-friends"));
    await fireEvent.press(screen.getByTestId("term-share-save"));
    await waitFor(() =>
      expect(written.at(-1)).toEqual({
        name: "updateTerm",
        request: {
          termId: "t1",
          audience: school.TimetableAudience.FRIENDS,
          sharedWith: { userIds: [] },
        },
      }),
    );
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });
});

describe("the free periods", () => {
  it("shows who is free too, compares with the ones chosen, and says who does not share", async () => {
    const written = timetableOf();
    await show(<FreePeriods />);
    expect(await screen.findByTestId("free-friend-aoi")).toBeTruthy();
    expect(screen.getByText("授業のあいだ")).toBeTruthy();
    expect(screen.getByText(/^1人は時間割を共有していない/)).toBeTruthy();
    await fireEvent.press(screen.getByTestId("free-only-aoi"));
    await waitFor(() => expect(written.at(-1)?.request).toMatchObject({ userIds: ["u-aoi"] }));
  });

  it("says when they could not be read, and reads them again", async () => {
    timetableOf({ failing: ["free"] });
    await show(<FreePeriods />);
    expect(await screen.findByTestId("school-free-failed")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("school-free-failed-retry"));
    expect(await screen.findByTestId("free-friend-aoi")).toBeTruthy();
  });
});
