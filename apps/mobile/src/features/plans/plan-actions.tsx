import { common, type plans } from "@tokuly/api";
import { type Offers, offers, type Subjects, type Surface } from "@tokuly/core/actions";
import { wayToPlan } from "@tokuly/core/plans";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { ActionRow, type ActionRuns } from "#/features/engagement/action-tiles";
import { useShareSheet } from "#/features/engagement/share-sheet";
import { useWayThere } from "#/features/map/way-there";
import { openInMaps } from "#/lib/maps";
import { RSVP_CHOICES, useRespond } from "./respond";

/** A plan as the subject of `@tokuly/core/actions`. */
export const planSubject = (plan: plans.Plan): Subjects["plan"] => ({
  id: plan.id,
  at: plan.place?.location,
  called: plan.place?.name,
});

export const planOffers = (plan: plans.Plan, surface: Surface): Offers =>
  offers("plan", planSubject(plan), plan, { surface, client: "app" });

/** What a plan's actions do, wherever it is shown; render `sheets` once beside them. */
export function usePlanRuns(plan: plans.Plan): { runs: ActionRuns; sheets: ReactNode } {
  const { t } = useTranslation("plans");
  const respond = useRespond(plan);
  const wayThere = useWayThere(wayToPlan(plan));
  const share = useShareSheet(
    { type: common.SubjectType.PLAN, id: plan.id },
    { title: plan.title },
  );
  return {
    runs: {
      join: RSVP_CHOICES.map(({ rsvp, key, emoji }) => ({
        key: `rsvp-${key}`,
        label: t(`rsvp.${key}`),
        icon: <Text className="text-xl">{emoji}</Text>,
        onPress: () => respond.mutate({ rsvp }),
      })),
      wayThere: wayThere.open,
      directions: () => plan.place && openInMaps(plan.place),
      comments: () => router.push(`/plans/${plan.id}/comments`),
      share: share.open,
    },
    sheets: (
      <>
        {wayThere.sheet}
        {share.sheet}
      </>
    ),
  };
}

/** The plan's actions at the foot of a card of it. */
export function PlanActionRow({ plan }: { plan: plans.Plan }) {
  const { runs, sheets } = usePlanRuns(plan);
  return (
    <>
      <ActionRow offers={planOffers(plan, "row")} about={plan.title} runs={runs} />
      {sheets}
    </>
  );
}
