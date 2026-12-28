import { type InfiniteData, useQueryClient } from "@tanstack/react-query";
import { school } from "@tokuly/api";
import type { AssignmentPage } from "@tokuly/core/school";
import { useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { EmptyState, NotRead, notRead, Page, Spinner } from "#/components/page";
import { AssignmentForm } from "./assignment-form";
import { NS, useAssignments } from "./data";

/**
 * The assignment `id` as the lists already read it (any filter), else from the list of all of
 * them; `undefined` while that list is still on its way.
 */
function useAssignment(id: string) {
  const queryClient = useQueryClient();
  const all = useAssignments(school.AssignmentFilter.ALL);
  const cached = queryClient
    .getQueriesData<InfiniteData<AssignmentPage>>({ queryKey: ["school", "assignments"] })
    .flatMap(([, data]) => data?.pages ?? [])
    .flatMap((page) => page.assignments)
    .find((assignment) => assignment.id === id);
  const found = cached ?? all.data?.assignments.find((assignment) => assignment.id === id);
  // Not among the pages read so far: the next one, until there are no more.
  const readOn = !found && !all.isPending && all.paging.hasNextPage;
  useEffect(() => {
    if (readOn && !all.paging.isFetchingNextPage) void all.paging.fetchNextPage();
  }, [readOn, all.paging]);
  const assignment = found ?? (notRead(all.paging) || readOn ? undefined : null);
  return { assignment, reading: all.paging };
}

/** `/school/edit-assignment?assignmentId=…`: the assignment's form, once it is read. */
export function EditAssignmentScreen() {
  const { assignmentId = "" } = useLocalSearchParams<{ assignmentId: string }>();
  const { assignment, reading } = useAssignment(assignmentId);
  const { t } = useTranslation(NS);
  if (assignment === undefined)
    return (
      <Page testID="edit-assignment">
        {notRead(reading) ? <NotRead query={reading} namespace={NS} /> : <Spinner />}
      </Page>
    );
  if (assignment === null)
    return (
      <Page testID="edit-assignment">
        <EmptyState emoji="🔍" title={t("errors:NOT_FOUND")} />
      </Page>
    );
  return <AssignmentForm key={assignment.id} assignment={assignment} />;
}
