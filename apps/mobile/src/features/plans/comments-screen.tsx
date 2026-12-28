import { useQueryClient } from "@tanstack/react-query";
import { common, type plans } from "@tokuly/api";
import { planKeys } from "@tokuly/core/plans";
import { notRead, Page } from "#/components/page";
import { CommentThread, commentKeys } from "#/features/comments";
import { usePlan } from "./data";
import { PlanMissing } from "./parts";

/** The comments of a plan, for the people in it: the app's one comment thread. */
export function PlanCommentsScreen({ planId }: { planId: string }) {
  const query = usePlan(planId);
  const plan = query.data;
  if (notRead(query) || !plan) return <PlanMissing query={query} />;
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
