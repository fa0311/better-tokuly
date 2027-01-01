import { type Timestamp, timestampNow } from "@bufbuild/protobuf/wkt";
import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, fromDate, school, toDate } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { firstChange } from "#/testing/leaving";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { AssignmentsScreen } from "../assignments-screen";
import { EditAssignmentScreen } from "../edit-assignment-screen";
import { ExamFormScreen, ExamResultScreen, ExamSubjectScreen } from "../exam-forms";
import { ExamScreen, ExamsScreen } from "../exams-screen";
import { NewAssignmentScreen } from "../new-assignment-screen";
import { SchoolScreen } from "../today-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
let mockTimeZone = "Asia/Tokyo";
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => ({ timeZone: mockTimeZone }),
}));
let mockParams: Record<string, string> = {};
jest.mock("expo-router", () => ({
  usePreventRemove: jest.requireActual("#/testing/leaving").usePreventRemove,
  router: { push: jest.fn(), back: jest.fn() },
  Stack: {
    Screen: ({ options }: { options?: { headerRight?(): ReactNode } }) =>
      options?.headerRight?.() ?? null,
  },
  useLocalSearchParams: () => mockParams,
}));

const math = create(school.SubjectSchema, {
  id: "s1",
  name: "数学",
  emoji: "📐",
  color: "#4fc3ff",
});
const homework = create(school.AssignmentSchema, {
  id: "a1",
  title: "数学のワーク p.30",
  subject: math,
  dueAt: fromDate(new Date(Date.now() + 86_400_000)),
  remind: true,
  urgency: school.AssignmentUrgency.TOMORROW,
});

const report = create(school.AssignmentSchema, {
  id: "a2",
  title: "英語のレポート",
  dueAt: fromDate(new Date(Date.now() + 7 * 86_400_000)),
  urgency: school.AssignmentUrgency.LATER,
});

/** The assignments created, as sent. */
const created: { dueAt?: Timestamp }[] = [];
/** The exam writes, by method, as sent. */
const examWrites: Record<string, unknown[]> = {};
const midterm = create(school.ExamSchema, {
  id: "x1",
  name: "期末テスト",
  startDate: "2099-12-01",
  endDate: "2099-12-03",
  status: school.ExamStatus.UPCOMING,
  daysUntilStart: 5,
  subjects: [{ id: "es1", subject: math, date: "2099-12-01", period: 2, scope: "p.80〜132" }],
});
/** The changes to assignments, as sent. */
const updated: Record<string, unknown>[] = [];

/**
 * One account's school services. `switchOnWrite` answers every write only
 * after the person switched to another account; `unreadable` refuses every
 * read (the network is down); `cheerRefusal` refuses a cheer with that
 * reason. `examCount` exams after `assignmentCount` assignments (all due
 * tomorrow) are due. What was written is listed.
 */
function schoolOf({
  switchOnWrite = false,
  unreadable = false,
  cheerRefusal,
  friendTimer = school.TimerState.RUNNING,
  examCount = 1,
  assignmentCount = 1,
  termCount = 1,
}: {
  switchOnWrite?: boolean;
  unreadable?: boolean;
  cheerRefusal?: string;
  friendTimer?: school.TimerState;
  examCount?: number;
  assignmentCount?: number;
  termCount?: number;
} = {}) {
  let switched = false;
  const written: string[] = [];
  created.length = 0;
  updated.length = 0;
  for (const method of Object.keys(examWrites)) delete examWrites[method];
  const write = <T,>(name: string, answer: T) => {
    written.push(name);
    if (switchOnWrite) switched = true;
    return Promise.resolve(answer);
  };
  const day = (date: string) =>
    create(school.TimetableDaySchema, {
      date,
      termId: "t1",
      kind: school.DayKind.SCHOOL_DAY,
      periods: [
        { number: 1, startMinute: 530, endMinute: 580 },
        { number: 2, startMinute: 590, endMinute: 640 },
      ],
      classes: [
        { date, period: 1, subject: math, entryId: "e1", status: school.ClassStatus.SCHEDULED },
        { date, period: 2, subject: math, entryId: "e2", status: school.ClassStatus.CANCELLED },
      ],
    });
  const read =
    <T,>(answer: () => T) =>
    async (..._args: unknown[]) => {
      if (unreadable) throw new Error("offline");
      return answer();
    };
  const client = {
    service: () => ({
      getNow: read(() => ({ now: create(school.ClassNowSchema, {}) })),
      getDay: async ({ date }: { date: string }) => {
        if (unreadable) throw new Error("offline");
        return { day: day(date) };
      },
      listDays: read(() => ({ days: [] })),
      listTerms: read(() => ({
        terms: Array.from({ length: termCount }, (_, i) =>
          create(school.TermSchema, { id: `t${i + 1}`, name: "2学期", current: true }),
        ),
      })),
      listExams: read(() => ({
        exams: Array.from({ length: examCount }, (_, i) =>
          create(school.ExamSchema, {
            id: `x${i + 1}`,
            name: "期末テスト",
            startDate: "2099-12-01",
            endDate: "2099-12-03",
            status: school.ExamStatus.UPCOMING,
            daysUntilStart: 5,
          }),
        ),
      })),
      // A second page behind `c2` for the list of every assignment.
      listAssignments: async ({
        filter,
        page,
      }: {
        filter: school.AssignmentFilter;
        page: { cursor: string };
      }) => {
        if (unreadable) throw new Error("offline");
        if (filter !== school.AssignmentFilter.ALL) {
          return {
            openCount: assignmentCount,
            overdueCount: 1,
            assignments: Array.from({ length: assignmentCount }, (_, i) =>
              i === 0
                ? homework
                : create(school.AssignmentSchema, { ...homework, id: `a${i + 1}` }),
            ),
          };
        }
        return page.cursor === "c2"
          ? { assignments: [report] }
          : { assignments: [homework], page: { nextCursor: "c2", hasMore: true } };
      },
      listStudyingFriends: read(() => ({
        friends: [
          create(school.StudyingFriendSchema, {
            sessionId: "f1",
            user: { id: "u2", handle: "mio", displayName: "みお" },
            studiedMs: 1_500_000,
            timer: {
              state: friendTimer,
              phase: school.TimerPhase.WORK,
              serverTime: timestampNow(),
            },
          }),
        ],
      })),
      updateAssignment: (request: Record<string, unknown>) => {
        updated.push(request);
        return write("done" in request ? "done" : "update", { assignment: homework });
      },
      createAssignment: (request: { dueAt?: Timestamp }) => {
        created.push(request);
        return write("create", { assignment: homework });
      },
      getExam: read(() => ({ exam: midterm })),
      ...Object.fromEntries(
        ["createExam", "updateExam", "deleteExam", "putExamSubject", "setExamResult"].map(
          (method) => [
            method,
            (request: unknown) => {
              examWrites[method] = [...(examWrites[method] ?? []), request];
              return write(method, { exam: midterm });
            },
          ],
        ),
      ),
      cheerStudy: () =>
        cheerRefusal
          ? Promise.reject(
              new ConnectError("", Code.ResourceExhausted, { "x-tokuly-error": cheerRefusal }),
            )
          : write("cheer", {}),
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "u1", api: client as never });
  jest.mocked(isActive).mockImplementation(() => !switched);
  return written;
}

async function show(children: ReactNode) {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        {children}
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}
afterEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
  mockTimeZone = "Asia/Tokyo";
});

describe("the school screen", () => {
  it("shows the day's classes, what is due and who is studying", async () => {
    schoolOf();
    await show(<SchoolScreen />);
    expect(await screen.findByTestId("school-day")).toBeTruthy();
    expect(screen.getByText("休講")).toBeTruthy();
    expect(await screen.findByText("数学のワーク p.30")).toBeTruthy();
    expect(screen.getByText("期末テスト")).toBeTruthy();
    expect(screen.getByText("12/1(火) 〜 12/3(木)")).toBeTruthy();
    expect(await screen.findByText("みお")).toBeTruthy();
  });

  it("without a term offers to make one in the place of the classes", async () => {
    schoolOf({ termCount: 0 });
    await show(<SchoolScreen />);
    expect(await screen.findByTestId("school-due")).toBeTruthy();
    await waitFor(() => expect(screen.queryByTestId("school-now")).toBeNull());
    expect(screen.queryByTestId("school-day")).toBeNull();
    expect(screen.getByTestId("fill-term")).toBeTruthy();
  });

  it("says it could not load instead of 「何もないよ」 when nothing can be read", async () => {
    schoolOf({ unreadable: true });
    await show(<SchoolScreen />);
    await waitFor(() => expect(screen.getAllByRole("alert").length).toBe(4));
    expect(screen.queryByTestId("school-due-empty")).toBeNull();
    expect(screen.queryByTestId("school-studying-empty")).toBeNull();
    expect(screen.queryByText("授業の予定はないよ")).toBeNull();
  });

  it("opens the exams for 「ほかN件」 when exams are among the ones left out", async () => {
    schoolOf({ examCount: 6 });
    await show(<SchoolScreen />);
    await fireEvent.press(await screen.findByText("ほか2件"));
    expect(router.push).toHaveBeenCalledWith("/school/exams");
  });

  it("opens the assignments for 「ほかN件」 when only assignments are left out", async () => {
    schoolOf({ examCount: 0, assignmentCount: 7 });
    await show(<SchoolScreen />);
    await fireEvent.press(await screen.findByText("ほか2件"));
    expect(router.push).toHaveBeenCalledWith("/school/assignments");
  });

  it("says a friend rests while the timer they count by is paused", async () => {
    schoolOf({ friendTimer: school.TimerState.PAUSED });
    await show(<SchoolScreen />);
    expect(await screen.findByText("休憩中")).toBeTruthy();
    expect(screen.getByText("25分")).toBeTruthy();
  });

  it("cheers a friend who is studying", async () => {
    const written = schoolOf();
    await show(<SchoolScreen />);
    await fireEvent.press(await screen.findByTestId("cheer-u2"));
    await waitFor(() => expect(written).toEqual(["cheer"]));
    expect(await screen.findByText("送ったよ")).toBeTruthy();
  });

  it("keeps the last cheer as sent while the friend's cool-down lasts", async () => {
    schoolOf({ cheerRefusal: "CHEER_TOO_SOON" });
    await show(<SchoolScreen />);
    await fireEvent.press(await screen.findByTestId("cheer-u2"));
    expect(await screen.findByText("送ったよ")).toBeTruthy();
    expect(said).toHaveBeenCalledWith("さっき送ったばかりだよ。少し待ってね");
  });

  it("does not say 「送ったよ」 when the sender's own limit refused the cheer", async () => {
    schoolOf({ cheerRefusal: "RATE_LIMITED" });
    await show(<SchoolScreen />);
    await fireEvent.press(await screen.findByTestId("cheer-u2"));
    await waitFor(() =>
      expect(said).toHaveBeenCalledWith("ちょっと待ってから、もう一度ためしてね"),
    );
    expect(screen.queryByText("送ったよ")).toBeNull();
    expect(screen.getByTestId("cheer-u2")).toBeTruthy();
  });
});

describe("assignments", () => {
  it("ticks one off", async () => {
    const written = schoolOf();
    await show(<AssignmentsScreen />);
    await fireEvent.press(await screen.findByTestId("assignment-done-a1"));
    await waitFor(() => expect(written).toEqual(["done"]));
    await waitFor(() => expect(said).toHaveBeenCalledWith("おわった！ えらい！"));
  });

  it("says how many are left and how many are late", async () => {
    schoolOf({ assignmentCount: 3 });
    await show(<AssignmentsScreen />);
    expect(await screen.findByText(/のこり3件/)).toBeTruthy();
    expect(screen.getByText(/期限切れ1件/)).toBeTruthy();
  });

  it("adds one with its memo and no reminder", async () => {
    schoolOf();
    await show(<NewAssignmentScreen />);
    await firstChange(() =>
      fireEvent.changeText(screen.getByTestId("assignment-title"), "レポート"),
    );
    await fireEvent.changeText(screen.getByTestId("assignment-memo"), "A4で2枚");
    await fireEvent(screen.getByTestId("assignment-remind"), "valueChange", false);
    await fireEvent.press(screen.getByTestId("assignment-save"));
    await waitFor(() => expect(created).toHaveLength(1));
    expect(created[0]).toMatchObject({ title: "レポート", memo: "A4で2枚", remind: false });
    await waitFor(() => expect(said).toHaveBeenCalledWith("課題を追加したよ"));
  });

  it("reads on past the first page at the end of the list", async () => {
    schoolOf();
    await show(<AssignmentsScreen />);
    await fireEvent.press(await screen.findByText("ぜんぶ"));
    expect(await screen.findByTestId("assignment-done-a1")).toBeTruthy();
    expect(screen.queryByTestId("assignment-done-a2")).toBeNull();
    await fireEvent(screen.getByTestId("assignments"), "onEndReached");
    expect(await screen.findByTestId("assignment-done-a2")).toBeTruthy();
  });

  it("adds one and goes back", async () => {
    const written = schoolOf();
    await show(<NewAssignmentScreen />);
    await fireEvent.changeText(screen.getByTestId("assignment-title"), "英語の単語テスト");
    await fireEvent.press(screen.getByTestId("assignment-due-today"));
    await fireEvent.press(screen.getByTestId("assignment-save"));
    await waitFor(() => expect(written).toEqual(["create"]));
    expect(router.back).toHaveBeenCalled();
  });

  it("is due at 23:59 on the account's calendar, across the change of the clocks", async () => {
    // Friday 30 October 2026, 20:00 in Los Angeles (summer time); a week on is winter time.
    mockTimeZone = "America/Los_Angeles";
    jest.spyOn(Date, "now").mockReturnValue(Date.parse("2026-10-31T03:00:00Z"));
    schoolOf();
    await show(<NewAssignmentScreen />);
    await fireEvent.changeText(screen.getByTestId("assignment-title"), "レポート");
    await fireEvent.press(screen.getByTestId("assignment-due-nextWeek"));
    await fireEvent.press(screen.getByTestId("assignment-save"));
    await waitFor(() => expect(created).toHaveLength(1));
    const dueAt = created[0]?.dueAt;
    expect(toDate(dueAt)?.toISOString()).toBe("2026-11-07T07:59:00.000Z");
  });
});

describe("editing an assignment", () => {
  it("finds it past the first page and saves its title, memo and reminder", async () => {
    const written = schoolOf();
    mockParams = { assignmentId: "a2" };
    await show(<EditAssignmentScreen />);
    const title = await screen.findByTestId("assignment-title");
    expect(title.props.value).toBe("英語のレポート");
    await fireEvent.changeText(title, " 英語のレポート 2枚 ");
    await fireEvent.changeText(screen.getByTestId("assignment-memo"), "ホチキスでとめる");
    await fireEvent(screen.getByTestId("assignment-remind"), "valueChange", true);
    await fireEvent.press(screen.getByTestId("assignment-save"));
    await waitFor(() => expect(written).toEqual(["update"]));
    expect(updated[0]).toEqual({
      assignmentId: "a2",
      title: "英語のレポート 2枚",
      subjectId: "",
      dueAt: expect.anything(),
      memo: "ホチキスでとめる",
      remind: true,
    });
    // The due time is kept to the minute.
    expect(Math.floor(toDate(updated[0]?.dueAt as Timestamp)!.getTime() / 60_000)).toBe(
      Math.floor(toDate(report.dueAt)!.getTime() / 60_000),
    );
    expect(router.back).toHaveBeenCalled();
  });

  it("opens from an assignment's row", async () => {
    schoolOf();
    await show(<AssignmentsScreen />);
    await fireEvent.press(await screen.findByTestId("assignment-open-a1"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/school/edit-assignment",
      params: { assignmentId: "a1" },
    });
  });
});

describe("exams", () => {
  it("has what is due above the exam periods, and the way to every assignment", async () => {
    schoolOf();
    await show(<ExamsScreen />);
    expect(await screen.findByTestId("due-exam-x1")).toBeTruthy();
    expect(screen.getByTestId("assignment-a1")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("assignments-all"));
    expect(router.push).toHaveBeenCalledWith("/school/assignments");
    await fireEvent.press(screen.getByTestId("assignment-add"));
    expect(router.push).toHaveBeenCalledWith("/school/new-assignment");
  });

  it("lists the exam periods and opens one", async () => {
    schoolOf();
    await show(<ExamsScreen />);
    await fireEvent.press(await screen.findByTestId("exam-x1"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/school/exam",
      params: { examId: "x1" },
    });
  });

  it("shows an exam's subjects, and its profile switch saves", async () => {
    const written = schoolOf();
    mockParams = { examId: "x1" };
    await show(<ExamScreen />);
    expect(await screen.findByText("p.80〜132")).toBeTruthy();
    await fireEvent(screen.getByTestId("exam-profile"), "valueChange", true);
    await waitFor(() => expect(written).toEqual(["updateExam"]));
    expect(examWrites.updateExam).toEqual([{ examId: "x1", showOnProfile: true }]);
  });

  it("has what is done to an exam in its menu", async () => {
    const written = schoolOf();
    await show(<ExamScreen />);
    await fireEvent.press(await screen.findByTestId("exam-menu"));
    await fireEvent.press(await screen.findByTestId("sheet-edit"));
    await waitFor(() =>
      expect(router.push).toHaveBeenCalledWith({
        pathname: "/school/exam-form",
        params: { examId: "x1" },
      }),
    );
    await fireEvent.press(screen.getByTestId("exam-menu"));
    expect(await screen.findByTestId("sheet-delete")).toBeTruthy();
    expect(written).toEqual([]);
  });

  it("adds an exam period and opens it", async () => {
    schoolOf();
    mockParams = {};
    await show(<ExamFormScreen />);
    await firstChange(() =>
      fireEvent.changeText(screen.getByTestId("exam-name"), " 2学期 中間テスト "),
    );
    await fireEvent.press(screen.getByTestId("exam-save"));
    await waitFor(() => expect(examWrites.createExam).toHaveLength(1));
    expect(examWrites.createExam?.[0]).toMatchObject({ name: "2学期 中間テスト" });
    await waitFor(() =>
      expect(router.push).toHaveBeenCalledWith({
        pathname: "/school/exam",
        params: { examId: "x1" },
      }),
    );
  });

  it("changes a subject's period and scope", async () => {
    schoolOf();
    mockParams = { examId: "x1", examSubjectId: "es1" };
    await show(<ExamSubjectScreen />);
    const first = await screen.findByTestId("exam-subject-period");
    await firstChange(() => fireEvent.changeText(first, "3"));
    await fireEvent.changeText(screen.getByTestId("exam-subject-scope"), "ワーク 第3章");
    await fireEvent.press(screen.getByTestId("exam-subject-save"));
    await waitFor(() =>
      expect(examWrites.putExamSubject).toEqual([
        {
          examId: "x1",
          examSubjectId: "es1",
          subjectId: "s1",
          date: "2099-12-01",
          period: 3,
          scope: "ワーク 第3章",
        },
      ]),
    );
    expect(router.back).toHaveBeenCalled();
  });

  it("notes how a test went", async () => {
    schoolOf();
    mockParams = { examId: "x1", examSubjectId: "es1" };
    await show(<ExamResultScreen />);
    const first = await screen.findByTestId("exam-result-score");
    await firstChange(() => fireEvent.changeText(first, "82"));
    await fireEvent.changeText(screen.getByTestId("exam-result-average"), "64.5");
    await fireEvent.press(screen.getByTestId("exam-result-save"));
    await waitFor(() =>
      expect(examWrites.setExamResult).toEqual([
        {
          examSubjectId: "es1",
          result: { score: 82, maxScore: 100, average: 64.5, rank: undefined, memo: "" },
        },
      ]),
    );
  });
});

describe("a school write answered after an account switch", () => {
  it("does not close the form over the next account's screens", async () => {
    const written = schoolOf({ switchOnWrite: true });
    await show(<NewAssignmentScreen />);
    await fireEvent.changeText(screen.getByTestId("assignment-title"), "英語の単語テスト");
    await fireEvent.press(screen.getByTestId("assignment-save"));
    await waitFor(() => expect(written).toEqual(["create"]));
    expect(router.back).not.toHaveBeenCalled();
    expect(said).not.toHaveBeenCalled();
  });

  it("does not mark the cheer as sent for the next account", async () => {
    const written = schoolOf({ switchOnWrite: true });
    await show(<SchoolScreen />);
    await fireEvent.press(await screen.findByTestId("cheer-u2"));
    await waitFor(() => expect(written).toEqual(["cheer"]));
    expect(screen.queryByText("送ったよ")).toBeNull();
  });
});
