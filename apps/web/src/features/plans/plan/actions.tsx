import { useRouter } from "@tanstack/react-router";
import { common, type plans } from "@tokuly/api";
import { type Offers, offers, type Subjects, type Surface } from "@tokuly/core/actions";
import { wayToPlan } from "@tokuly/core/plans";
import type { ReactNode } from "react";
import { commentsAt } from "#/features/comments";
import { ActionRow, type ActionRuns, useShareEntries, useWayThere } from "#/features/engagement";
import { openInMaps } from "#/lib/maps";
import { useTranslation } from "#/lib/use-translation";
import { RSVP_CHOICES, useRespond } from "./respond";

/** A plan as the subject of `@tokuly/core/actions`. */
export const planSubject = (plan: plans.Plan): Subjects["plan"] => ({
  id: plan.id,
  at: plan.place?.location,
  called: plan.place?.name,
});

export const planOffers = (plan: plans.Plan, surface: Surface): Offers =>
  offers("plan", planSubject(plan), plan, { surface, client: "web" });

/** What a plan's actions do, wherever it is shown; render `sheets` once beside them. */
export function usePlanRuns(
  plan: plans.Plan,
  { comments }: { comments?: () => void } = {},
): { runs: ActionRuns; sheets: ReactNode } {
  const { t } = useTranslation("plans");
  const router = useRouter();
  const respond = useRespond(plan);
  const wayThere = useWayThere(wayToPlan(plan));
  const share = useShareEntries(
    { type: common.SubjectType.PLAN, id: plan.id },
    { title: plan.title },
  );
  return {
    runs: {
      join: RSVP_CHOICES.map(({ rsvp, key, emoji }) => ({
        id: key,
        label: t(`rsvp.${key}`),
        icon: <span aria-hidden>{emoji}</span>,
        onSelect: () => respond.mutate({ rsvp }),
      })),
      wayThere: wayThere.open,
      directions: () => plan.place && openInMaps(plan.place),
      comments: comments ?? (() => void router.navigate({ href: commentsAt(`/plans/${plan.id}`) })),
      share: share.actions,
    },
    sheets: (
      <>
        {wayThere.dialog}
        {share.sheets}
      </>
    ),
  };
}

/** The plan's actions at the foot of a card of it. */
export function PlanActionRow({ plan, className }: { plan: plans.Plan; className?: string }) {
  const { runs, sheets } = usePlanRuns(plan);
  return (
    <>
      <ActionRow
        offers={planOffers(plan, "row")}
        about={plan.title}
        runs={runs}
        className={className}
      />
      {sheets}
    </>
  );
}
