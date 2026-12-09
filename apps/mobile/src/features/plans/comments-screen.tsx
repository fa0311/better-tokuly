import { useQueryClient } from "@tanstack/react-query";
import { common, type plans } from "@tokuly/api";
import { planKeys } from "@tokuly/core/plans";
import { Page, Spinner } from "#/components/page";
import { CommentThread, commentKeys } from "#/features/comments";
import { usePlan } from "./data";
import { PlanMissing } from "./parts";

/** The comments of a plan, for the people in it: the app's one comment thread. */
export function PlanCommentsScreen({ planId }: { planId: string }) {
  const { data: plan, isPending, isError } = usePlan(planId);
  if (isPending) return <Spinner />;
  if (isError || !plan) return <PlanMissing />;
  return <Comments plan={plan} />;
}

function Comments({ plan }: { plan: plans.Plan }) {
  const queryClient = useQueryClient();
  const subject = { type: common.SubjectType.PLAN, id: plan.id };
  return (
    <Page
      testID="comments-screen"
      refresh={() => queryClient.invalidateQueries({ queryKey: commentKeys.subject(subject) })}
    >
      <CommentThread
        subject={subject}
        // The plan's row counts its comments.
        onChanged={() => void queryClient.invalidateQueries({ queryKey: planKeys.plan(plan.id) })}
      />
    </Page>
  );
}
