import { createFileRoute } from "@tanstack/react-router";
import { PlanNewScreen } from "#/features/plans/plan/plan-new-screen";

/** `/plans/new?invite=<user id>`: a new plan with that friend invited already. */
export const Route = createFileRoute("/_app/plans/new")({
  validateSearch: (search: Record<string, unknown>): { invite?: string } =>
    typeof search.invite === "string" ? { invite: search.invite } : {},
  component: NewPlan,
});

function NewPlan() {
  return <PlanNewScreen inviteId={Route.useSearch().invite} />;
}
