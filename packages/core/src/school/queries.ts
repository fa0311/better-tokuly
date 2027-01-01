import type { school } from "@tokuly/api";
import type { ClientSource } from "../query";
import { schoolKeys as keys } from "./keys";

type Timetable = ClientSource<typeof school.TimetableService>;
type Settings = ClientSource<typeof school.SchoolService>;
type Study = ClientSource<typeof school.StudyService>;
type Rooms = ClientSource<typeof school.StudyRoomService>;
type Exams = ClientSource<typeof school.ExamService>;
type Assignments = ClientSource<typeof school.AssignmentService>;

/** How many friends' timetables a page asks for: the server's most. */
const FRIEND_PAGE_SIZE = 30;

/** Pages of friends' timetables read at most, however many the server says there are. */
const FRIEND_PAGES_MAX = 20;

/** How many assignments a list asks for at a time. */
const ASSIGNMENT_PAGE_SIZE = 100;

/** One page of the caller's assignments, as it is cached. The counts are of all their open ones. */
export interface AssignmentPage {
  assignments: school.Assignment[];
  nextCursor: string;
  openCount: number;
  overdueCount: number;
}

/** The assignments loaded so far, with the counts of the first page; `undefined` until it is there. */
export function loadedAssignments(pages: readonly AssignmentPage[] | undefined) {
  const [first] = pages ?? [];
  if (!first) return undefined;
  return {
    assignments: (pages ?? []).flatMap((page) => page.assignments),
    openCount: first.openCount,
    overdueCount: first.overdueCount,
  };
}

/**
 * Query options of what the school screens read on every app. `userId`
 * empty is the caller; another user's timetable is only what they share
 * with the caller ("not shared" is a final answer, never asked again).
 * Each app adds `enabled` and its hooks around them.
 */
export const schoolQueries = {
  /** The caller's school settings; nothing is shown as "off" while they are not known. */
  settings: (client: Settings) => ({
    queryKey: keys.settings,
    queryFn: async () => (await client().getSchoolSettings({})).settings ?? null,
  }),
  /** The caller's terms, the one in use marked. */
  terms: (client: Timetable) => ({
    queryKey: keys.terms,
    queryFn: async () => (await client().listTerms({})).terms,
  }),
  /** A term with its classes. */
  term: (client: Timetable, termId: string) => ({
    queryKey: keys.term(termId),
    queryFn: () => client().getTerm({ termId }),
  }),
  /** The caller's subjects by name; archived ones only when asked for. */
  subjects: (client: Timetable, includeArchived = false) => ({
    queryKey: keys.subjects(includeArchived),
    queryFn: async () => (await client().listSubjects({ includeArchived })).subjects,
  }),
  /** Friends who share a timetable with the caller, with what they are in now. */
  friendTimetables: (client: Timetable) => ({
    queryKey: keys.friendTimetables,
    queryFn: async () => {
      // Every page: the server holds at most 30 to a page, and a friend list is short.
      const timetables: school.FriendTimetable[] = [];
      let cursor = "";
      for (let read = 0; read < FRIEND_PAGES_MAX; read++) {
        const answer = await client().listFriendTimetables({
          page: { limit: FRIEND_PAGE_SIZE, cursor },
        });
        timetables.push(...answer.timetables);
        if (!answer.page?.hasMore || !answer.page.nextCursor) break;
        cursor = answer.page.nextCursor;
      }
      return timetables;
    },
  }),
  /** A friend's term as they share it (their current one when `termId` is empty), without memos. */
  friendTimetable: (client: Timetable, userId: string, termId = "") => ({
    queryKey: keys.friendTimetable(userId, termId),
    queryFn: () => client().getFriendTimetable({ userId, termId }),
  }),
  /** The caller's free periods of the week from `start`, each with the friends (`only`, or all) free then too. */
  free: (client: Timetable, start: string, only: string[]) => ({
    queryKey: keys.free(start, only),
    queryFn: () => client().findCommonFreePeriods({ startDate: start, days: 7, userIds: only }),
  }),
  /** The period times a term can start from. */
  presets: (client: Timetable) => ({
    queryKey: keys.presets,
    queryFn: async () => (await client().listLayoutPresets({})).presets,
  }),
  /** The class in progress and the next one; asked again every minute while on screen. */
  now: (client: Timetable, userId = "") => ({
    queryKey: keys.now(userId),
    queryFn: async () => (await client().getNow({ userId })).now,
    refetchInterval: 60_000,
  }),
  /** One date resolved: its periods, the classes that take place, what changed. */
  day: (client: Timetable, date: string, userId = "") => ({
    queryKey: keys.day(date, userId),
    queryFn: async () => (await client().getDay({ date, userId })).day,
  }),
  /** The dates from `start` to `end` (both included), resolved. */
  days: (client: Timetable, start: string, end: string) => ({
    queryKey: keys.days(start, end),
    queryFn: async () => (await client().listDays({ startDate: start, endDate: end })).days,
  }),
  progress: (client: Study) => ({
    queryKey: keys.progress,
    queryFn: async () => (await client().getStudyProgress({})).progress,
  }),
  /** Study time of a day, week or month: the total, each day, each subject. */
  summary: (client: Study, period: school.StatsPeriod) => ({
    queryKey: keys.summary(period),
    queryFn: () => client().getStudySummary({ period }),
  }),
  /** A year of study by day: the caller's, or a friend's (`userId`) as they share it. */
  heatmap: (client: Study, userId = "") => ({
    queryKey: keys.heatmap(userId),
    queryFn: () => client().getStudyHeatmap({ userId }),
    retry: false,
  }),
  /** The study log, newest first, in pages. */
  sessions: (client: Study) => ({
    queryKey: keys.sessions,
    queryFn: ({ pageParam }: { pageParam: string }) =>
      client().listStudySessions({ page: { limit: 20, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: (page: school.ListStudySessionsResponse) =>
      page.page?.nextCursor || undefined,
  }),
  /** The week's ranking among friends who joined it: the week of `anchor`, this one when empty. */
  ranking: (client: Study, anchor = "") => ({
    queryKey: keys.ranking(anchor),
    queryFn: () => client().getStudyRanking({ anchorDate: anchor }),
  }),
  /** Who cheered during a session of the caller's. */
  cheers: (client: Study, sessionId: string) => ({
    queryKey: keys.cheers(sessionId),
    queryFn: async () =>
      (await client().listStudyCheers({ sessionId, page: { limit: 100 } })).cheers,
  }),
  /**
   * Friends studying right now, as the server lets the caller see them. Each
   * with the timer they count by; `sync` notes its clock the moment they arrive.
   */
  studying: (client: Study, sync: (timer?: school.TimerSnapshot) => void) => ({
    queryKey: keys.studying,
    queryFn: async () => {
      const { friends } = await client().listStudyingFriends({});
      sync(friends[0]?.timer);
      return friends;
    },
  }),
  /**
   * The open rooms of a scope. Their timers carry the server's clock: `sync`
   * notes it the moment they arrive. Always read again when shown.
   */
  rooms: (
    client: Rooms,
    scope: school.RoomScope,
    sync: (timer?: school.TimerSnapshot) => void,
  ) => ({
    queryKey: keys.rooms(scope),
    queryFn: async () => {
      const { rooms } = await client().listStudyRooms({ scope, page: { limit: 50 } });
      sync(rooms[0]?.timer);
      return rooms;
    },
    staleTime: 0,
  }),
  /** One room with everyone in it; `undefined` once it is gone. */
  room: (client: Rooms, roomId: string, sync: (timer?: school.TimerSnapshot) => void) => ({
    queryKey: keys.room(roomId),
    queryFn: async ({ signal }: { signal?: AbortSignal }) => {
      const { room } = await client().getStudyRoom({ roomId }, { signal });
      sync(room?.timer);
      return room;
    },
    staleTime: 0,
  }),
  exams: (client: Exams) => ({
    queryKey: keys.exams,
    queryFn: async () => (await client().listExams({})).exams,
  }),
  /** The caller's assignments by urgency, in pages. */
  assignments: (client: Assignments, filter: school.AssignmentFilter) => ({
    queryKey: keys.assignments(filter),
    queryFn: async ({ pageParam }: { pageParam: string }): Promise<AssignmentPage> => {
      const response = await client().listAssignments({
        filter,
        page: { limit: ASSIGNMENT_PAGE_SIZE, cursor: pageParam },
      });
      return {
        assignments: response.assignments,
        nextCursor: response.page?.nextCursor ?? "",
        openCount: response.openCount,
        overdueCount: response.overdueCount,
      };
    },
    initialPageParam: "",
    getNextPageParam: (page: AssignmentPage) => page.nextCursor || undefined,
  }),
};
