import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { school } from "@tokuly/api";
import { DEFAULT_TIME_ZONE, zonedTime } from "@tokuly/core/format";
import { loadedAssignments, schoolKeys, schoolQueries } from "@tokuly/core/school";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { api } from "#/lib/api";
import { useNow } from "#/lib/clock";
import { syncClock } from "./clock";

export { asAccount };

/**
 * School in the query cache. The keys, query options and rules are
 * `@tokuly/core/school`; this file wires them to the phone's API client.
 * Every client is `api()` when called: whoever is signed in now. The cache
 * starts over with every account switch, so nothing of one account's school
 * is ever shown to the next.
 */
export const settingsClient = () => api().service(school.SchoolService);
export const timetableClient = () => api().service(school.TimetableService);
export const studyClient = () => api().service(school.StudyService);
export const roomClient = () => api().service(school.StudyRoomService);
export const examClient = () => api().service(school.ExamService);
export const assignmentClient = () => api().service(school.AssignmentService);

/** Strings of this area (`@tokuly/i18n`). */
export const NS = "school";

/** The signed-in account's time zone: the API's dates and "today" are on its calendar, not the phone's. */
export function useAccountTimeZone(): string {
  return useMe()?.timeZone || DEFAULT_TIME_ZONE;
}

/**
 * "Now" on the account's clock, again every `everyMs` and whenever the app
 * comes back to the front (a night in the background moves on to the new day).
 */
export function useAccountNow(everyMs = 30_000) {
  const zone = useAccountTimeZone();
  const ms = useNow(everyMs);
  return { ms, zone, ...zonedTime(ms, zone) };
}

export function useSchoolSettings() {
  return useQuery(schoolQueries.settings(settingsClient));
}

export function useClassNow() {
  return useQuery(schoolQueries.now(timetableClient));
}

/** One date resolved: the caller's, or a friend's (`userId`) as they share it. */
export function useDay(date: string, userId = "") {
  return useQuery(schoolQueries.day(timetableClient, date, userId));
}

export function useWeek(monday: string, sunday: string) {
  return useQuery(schoolQueries.days(timetableClient, monday, sunday));
}

export function useExams() {
  return useQuery(schoolQueries.exams(examClient));
}

/** One exam period with its subjects and results; refreshed with the list (`refreshSchool(…, "exams")`). */
export function useExam(examId: string) {
  return useQuery({
    queryKey: schoolKeys.exam(examId),
    queryFn: async () => (await examClient().getExam({ examId })).exam ?? null,
    enabled: examId !== "",
  });
}

/** The caller's assignments as far as they are loaded, with the open counts; `paging` reads on. */
export function useAssignments(filter: school.AssignmentFilter) {
  const query = useInfiniteQuery(schoolQueries.assignments(assignmentClient, filter));
  return { ...query, data: loadedAssignments(query.data?.pages), paging: query };
}

export function useProgress() {
  return useQuery(schoolQueries.progress(studyClient));
}

export function useStudyingFriends() {
  return useQuery(schoolQueries.studying(studyClient, syncClock));
}

/** The caller's terms, the one in use marked. */
export function useTerms() {
  return useQuery(schoolQueries.terms(timetableClient));
}

/** A term with its classes (nothing asked while there is no term). */
export function useTerm(termId: string | undefined) {
  return useQuery({
    ...schoolQueries.term(timetableClient, termId ?? ""),
    enabled: Boolean(termId),
  });
}

/** The caller's subjects; the ones put away too where they are managed (`archived`). */
export function useSubjects(archived = false) {
  return useQuery(schoolQueries.subjects(timetableClient, archived));
}

export function usePresets() {
  return useQuery(schoolQueries.presets(timetableClient));
}

/** Friends who share a timetable with the caller, with what they are in now (asked again every minute). */
export function useFriendTimetables() {
  return useQuery({ ...schoolQueries.friendTimetables(timetableClient), refetchInterval: 60_000 });
}

export function useFriendTimetable(userId: string, termId = "") {
  return useQuery(schoolQueries.friendTimetable(timetableClient, userId, termId));
}

/** The caller's free periods of the week from `start`, with the friends (`only`, or all) free then too. */
export function useFreePeriods(start: string, only: string[]) {
  return useQuery(schoolQueries.free(timetableClient, start, only));
}

/** What a friend is in now, as they share it. */
export function useFriendNow(userId: string) {
  return useQuery(schoolQueries.now(timetableClient, userId));
}

/** The open rooms of a scope, read again whenever they are shown. */
export function useRooms(scope: school.RoomScope) {
  return useQuery(schoolQueries.rooms(roomClient, scope, syncClock));
}

/** One room with everyone in it. */
export function useRoom(roomId: string) {
  return useQuery(schoolQueries.room(roomClient, roomId, syncClock));
}
