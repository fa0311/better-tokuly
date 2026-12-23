import { createFileRoute } from "@tanstack/react-router";
import { planStart } from "@tokuly/core/plans";
import { useMemo } from "react";
import { PlanNewScreen } from "#/features/plans/plan/plan-new-screen";

/** What a plan can be started from (`planStart` of `@tokuly/core/plans` reads it). */
const PARTS = ["invite", "handle", "group", "community", "place", "at", "name", "day"] as const;
type Search = Partial<Record<(typeof PARTS)[number], string>>;

/** `/plans/new?invite=<user ids>&place=<place id>…`: a new plan with those filled in already. */
export const Route = createFileRoute("/_app/plans/new")({
  validateSearch: (search: Record<string, unknown>): Search =>
    Object.fromEntries(
      PARTS.flatMap((part) => {
        const value = search[part];
        return typeof value === "string" || typeof value === "number"
          ? [[part, String(value)]]
          : [];
      }),
    ),
  component: NewPlan,
});

function NewPlan() {
  const search = Route.useSearch();
  return <PlanNewScreen start={useMemo(() => planStart(search), [search])} />;
}
