import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { chat, create, fromDate, school } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { Alert } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { FriendTimetableScreen } from "../friend-timetable-screen";
import { SchoolFriendsScreen } from "../friends-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("#/features/session/store", () => ({ useMe: () => ({ timeZone: "Asia/Tokyo" }) }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn() },
  Stack: { Screen: () => null },
}));

const math = create(school.SubjectSchema, {
  id: "s1",
  name: "数学Ⅱ",
  shortName: "数Ⅱ",
  emoji: "📐",
  color: "#4fc3ff",
});
const english = create(school.SubjectSchema, {
  id: "s2",
  name: "英語",
  shortName: "英",
  emoji: "🔤",
  color: "#ff9b71",
});
const physics = create(school.SubjectSchema, {
  id: "s3",
  name: "物理",
  shortName: "物",
  color: "#80ed99",
});

const layout = create(school.PeriodLayoutSchema, {
  weekdays: [school.Weekday.MONDAY, school.Weekday.TUESDAY],
  periods: [
    { number: 1, startMinute: 530, endMinute: 580 },
    { number: 2, startMinute: 590, endMinute: 640 },
  ],
});

const termA = create(school.TermSchema, {
  id: "t-friend-1",
  name: "2026年度 前期",
  alternatingWeeks: true,
  layout,
});

const termB = create(school.TermSchema, {
  id: "t-friend-2",
  name: "2026年度 後期",
  alternatingWeeks: false,
  layout,
});

const ownTerm = create(school.TermSchema, {
  id: "t-own-1",
  name: "自分の前期",
  current: true,
  layout,
});

interface MockOptions {
  friendTimetables?: school.FriendTimetable[];
  notShared?: boolean;
  freeUserIdsCalled?: string[][];
  copied?: school.CopyFriendTimetableRequest[];
  openedDirect?: string[];
  ownTerms?: school.Term[];
}

function mockSchool(options: MockOptions = {}) {
  const {
    friendTimetables = [
      create(school.FriendTimetableSchema, {
        user: { id: "u2", handle: "mio", displayName: "みお" },
        now: {
          current: {
            period: 1,
            endMinute: 580,
            subject: math,
            startsAt: fromDate(new Date(Date.now() - 600_000)),
            endsAt: fromDate(new Date(Date.now() + 600_000)),
          },
        },
      }),
      create(school.FriendTimetableSchema, {
        user: { id: "u3", handle: "ren", displayName: "れん" },
        now: {},
      }),
    ],
    notShared = false,
    freeUserIdsCalled = [],
    copied = [],
    openedDirect = [],
    ownTerms = [ownTerm],
  } = options;

  const timetableService = {
    listFriendTimetables: async () => ({ timetables: friendTimetables }),
    findCommonFreePeriods: async (req: { startDate: string; userIds: string[] }) => {
      freeUserIdsCalled.push(req.userIds);
      return {
        periods: [
          create(school.FreePeriodSchema, {
            date: req.startDate,
            period: 2,
            startMinute: 590,
            endMinute: 640,
            betweenClasses: true,
            freeFriends:
              req.userIds.length === 0 || req.userIds.includes("u2")
                ? [{ id: "u2", handle: "mio", displayName: "みお" }]
                : [],
          }),
        ],
        notSharedUserIds: ["u9"],
      };
    },
    getFriendTimetable: async ({ termId }: { userId: string; termId: string }) => {
      if (notShared) {
        throw new ConnectError("", Code.PermissionDenied, {
          "x-tokuly-error": "TIMETABLE_NOT_SHARED",
        });
      }
      if (termId === termB.id) {
        return create(school.GetFriendTimetableResponseSchema, {
          term: termB,
          otherTerms: [termA],
          entries: [
            {
              id: "e-b1",
              weekday: school.Weekday.TUESDAY,
              period: 1,
              weekPattern: school.WeekPattern.EVERY,
              subject: physics,
            },
          ],
        });
      }
      return create(school.GetFriendTimetableResponseSchema, {
        term: termA,
        otherTerms: [termB],
        entries: [
          {
            id: "e1",
            weekday: school.Weekday.MONDAY,
            period: 1,
            weekPattern: school.WeekPattern.EVERY,
            subject: math,
          },
          {
            id: "e2",
            weekday: school.Weekday.MONDAY,
            period: 2,
            weekPattern: school.WeekPattern.A,
            subject: english,
          },
          {
            id: "e3",
            weekday: school.Weekday.MONDAY,
            period: 2,
            weekPattern: school.WeekPattern.B,
            subject: physics,
          },
        ],
      });
    },
    getNow: async () => ({
      now: create(school.ClassNowSchema, {
        current: {
          period: 1,
          endMinute: 580,
          subject: math,
          startsAt: fromDate(new Date(Date.now() - 600_000)),
          endsAt: fromDate(new Date(Date.now() + 600_000)),
        },
      }),
    }),
    getDay: async ({ date }: { date: string }) => ({
      day: create(school.TimetableDaySchema, {
        date,
        termId: termA.id,
        kind: school.DayKind.SCHOOL_DAY,
        periods: [
          { number: 1, startMinute: 530, endMinute: 580 },
          { number: 2, startMinute: 590, endMinute: 640 },
        ],
        classes: [
          { date, period: 1, subject: math, entryId: "e1", status: school.ClassStatus.SCHEDULED },
        ],
      }),
    }),
    listTerms: async () => ({ terms: ownTerms }),
    copyFriendTimetable: async (req: school.CopyFriendTimetableRequest) => {
      copied.push(req);
      return create(school.CopyFriendTimetableResponseSchema, {
        term: ownTerm,
        copiedEntryCount: 3,
        skippedEntryCount: 1,
      });
    },
  };

  const conversationService = {
    openDirect: async ({ userId }: { userId: string }) => {
      openedDirect.push(userId);
      return { conversation: create(chat.ConversationSchema, { id: `c-${userId}` }) };
    },
  };

  const client = {
    service: (svc: unknown) =>
      svc === chat.ConversationService ? conversationService : timetableService,
  };

  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "u1", api: client as never });
  jest.mocked(isActive).mockReturnValue(true);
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

beforeEach(() => jest.spyOn(Alert, "alert").mockImplementation(() => {}));
afterEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

describe("friends' timetables screen", () => {
  it("lists friends who share their timetable with current class and navigates on press", async () => {
    mockSchool();
    await show(<SchoolFriendsScreen />);
    expect(await screen.findByText("みお")).toBeTruthy();
    expect(screen.getByText("授業中")).toBeTruthy();
    expect(screen.getByText("数学Ⅱ")).toBeTruthy();
    expect(screen.getByText("れん")).toBeTruthy();
    expect(screen.getByText("いまは授業なし")).toBeTruthy();

    await fireEvent.press(screen.getByTestId("friend-timetable-u2"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/school/friends/[userId]",
      params: { userId: "u2" },
    });
  });

  it("shows empty state when nobody shares a timetable", async () => {
    mockSchool({ friendTimetables: [] });
    await show(<SchoolFriendsScreen />);
    expect(await screen.findByText("まだだれも時間割を共有していないよ")).toBeTruthy();
  });

  it("shows common free periods, filters by friend, and opens direct chat", async () => {
    const freeUserIdsCalled: string[][] = [];
    const openedDirect: string[] = [];
    mockSchool({ freeUserIdsCalled, openedDirect });
    await show(<SchoolFriendsScreen initialTab="free" />);

    expect(await screen.findByText("2限")).toBeTruthy();
    expect(screen.getByText("授業のあいだ")).toBeTruthy();
    expect(screen.getByText(/1人は時間割を共有していないので/)).toBeTruthy();

    await fireEvent.press(screen.getByTestId("free-filter-u3"));
    await waitFor(() => expect(freeUserIdsCalled).toContainEqual(["u3"]));
    expect(await screen.findByText("この時間は自分だけ")).toBeTruthy();

    await fireEvent.press(screen.getByTestId("free-filter-everyone"));
    await waitFor(() => expect(screen.queryByText("この時間は自分だけ")).toBeNull());

    const msgButton = await screen.findByLabelText("みおさんにメッセージ");
    await fireEvent.press(msgButton);
    await waitFor(() => expect(openedDirect).toEqual(["u2"]));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/chat/[id]",
      params: { id: "c-u2" },
    });
  });
});

describe("friend timetable detail screen", () => {
  it("shows the friend's grid (with A/B weeks), term switcher, and today's classes", async () => {
    mockSchool();
    await show(<FriendTimetableScreen userId="u2" />);

    expect(await screen.findByTestId("friend-timetable-grid")).toBeTruthy();
    expect(screen.getByText("数Ⅱ")).toBeTruthy();
    expect(screen.getByText("英")).toBeTruthy();
    expect(screen.getByText("物")).toBeTruthy();
    expect(await screen.findByTestId("school-day")).toBeTruthy();

    await fireEvent.press(screen.getByTestId("friend-term-t-friend-2"));
    await waitFor(() => expect(screen.queryByText("数Ⅱ")).toBeNull());
    expect(await screen.findByText("物")).toBeTruthy();
  });

  it("respects sharing scope when the friend has not shared their timetable", async () => {
    mockSchool({ notShared: true });
    await show(<FriendTimetableScreen userId="u2" />);

    expect(await screen.findByTestId("friend-timetable-unavailable")).toBeTruthy();
    expect(screen.getByText("ともだちが時間割を共有すると見られるようになるよ")).toBeTruthy();
    expect(screen.queryByTestId("friend-timetable-grid")).toBeNull();
  });

  it("copies a friend's timetable as a new term", async () => {
    const copied: school.CopyFriendTimetableRequest[] = [];
    mockSchool({ copied, ownTerms: [] });
    await show(<FriendTimetableScreen userId="u2" />);

    await fireEvent.press(await screen.findByTestId("friend-timetable-copy"));
    await fireEvent.changeText(await screen.findByTestId("copy-name"), "みおの時間割");
    await fireEvent.press(screen.getByTestId("copy-submit"));

    await waitFor(() => expect(copied).toHaveLength(1));
    expect(copied[0]).toMatchObject({
      userId: "u2",
      termId: "t-friend-1",
      targetTermId: "",
      name: "みおの時間割",
      overwrite: false,
    });
    expect(Alert.alert).toHaveBeenCalledWith("3コマをコピーしたよ!", "1コマは入れられなかったよ");
  });
});
