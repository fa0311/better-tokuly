import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { school } from "@tokuly/api";
import { loadedAssignments, schoolKeys, schoolQueries } from "@tokuly/core/school";
import { useEffect } from "react";
import { toast } from "sonner";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { syncClock } from "./timer";

export const settingsClient = () => api().service(school.SchoolService);
export const timetableClient = () => api().service(school.TimetableService);
export const studyClient = () => api().service(school.StudyService);
export const roomClient = () => api().service(school.StudyRoomService);
export const examClient = () => api().service(school.ExamService);
export const assignmentClient = () => api().service(school.AssignmentService);

/** Shows why an action failed, in the school feature's own words where it has them. */
export function toastError(error: unknown): void {
  toast.error(errorMessage(error, { namespace: "school" }));
}

export function useSchoolSettings() {
  return useQuery({
    queryKey: schoolKeys.settings,
    queryFn: async () => (await settingsClient().getSchoolSettings({})).settings,
  });
}

/** Friends who share a timetable with the caller, with what they are in now. */
export const useFriendTimetables = () => useQuery(schoolQueries.friendTimetables(timetableClient));

/** Friends who are studying right now. */
export const useStudyingFriends = () => useQuery(schoolQueries.studying(studyClient, syncClock));

/** The caller's subjects by name; archived ones only when asked for. */
export function useSubjects(includeArchived = false, enabled = true) {
  return useQuery({ ...schoolQueries.subjects(timetableClient, includeArchived), enabled });
}

export function useTerms() {
  return useQuery(schoolQueries.terms(timetableClient));
}

export function useTerm(termId: string | undefined) {
  return useQuery({
    ...schoolQueries.term(timetableClient, termId ?? ""),
    enabled: Boolean(termId),
  });
}

/** The class in progress and the next one; asked again every minute while on screen. */
export function useClassNow(userId = "") {
  return useQuery(schoolQueries.now(timetableClient, userId));
}

export function useProgress() {
  return useQuery(schoolQueries.progress(studyClient));
}

export function useExams() {
  return useQuery(schoolQueries.exams(examClient));
}

/** The caller's assignments as far as they are loaded, with the open counts; `paging` reads on. */
export function useAssignments(filter: school.AssignmentFilter) {
  const query = useInfiniteQuery(schoolQueries.assignments(assignmentClient, filter));
  return { ...query, data: loadedAssignments(query.data?.pages), paging: query };
}

/**
 * The assignment `id`, read on through the caller's until it is found: `undefined` while they are on
 * their way, `null` when it is none of them.
 */
export function useAssignment(id: string) {
  const { data, paging } = useAssignments(school.AssignmentFilter.ALL);
  const found = data?.assignments.find((assignment) => assignment.id === id);
  const readOn =
    !found && paging.hasNextPage && !paging.isFetchingNextPage && !paging.isFetchNextPageError;
  useEffect(() => {
    if (readOn) void paging.fetchNextPage();
  }, [readOn, paging]);
  if (found) return found;
  return paging.isPending || paging.hasNextPage ? undefined : null;
}
