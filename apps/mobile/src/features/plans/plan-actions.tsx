import { common, type community, type plans } from "@tokuly/api";
import { type Offers, offers, type Subjects, type Surface } from "@tokuly/core/actions";
import { wayToPlan } from "@tokuly/core/plans";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { Text } from "react-native";
import { useCommunity } from "#/features/community/data";
import { useJoin } from "#/features/community/membership";
import { ActionRow, type ActionRuns } from "#/features/engagement/action-tiles";
import { useShareSheet } from "#/features/engagement/share-sheet";
import { useWayThere } from "#/features/map/way-there";
import { openInMaps } from "#/lib/maps";
import { useMyAnswer } from "./respond";

/** A plan as the subject of `@tokuly/core/actions`. */
export const planSubject = (plan: plans.Plan): Subjects["plan"] => ({
  id: plan.id,
  at: plan.place?.location,
  called: plan.place?.name,
});

/** `c`: the community whose plan it is, which says who answers it. */
export const planOffers = (
  plan: plans.Plan,
  surface: Surface,
  c: community.Community | undefined,
): Offers =>
  offers(
    "plan",
    planSubject(plan),
    {
      myRole: plan.myRole,
      status: plan.status,
      over: plan.over,
      community: c && { viewer: c.viewer, visibility: c.visibility, now: Date.now() },
    },
    { surface, client: "app" },
  );

/** The community whose plan it is; nothing is asked for one among friends. */
export const usePlanCommunity = (plan: plans.Plan | null | undefined) =>
  useCommunity(plan?.community?.handle ?? "");

/** What a plan's actions do, wherever it is shown; render `sheets` once beside them. */
export function usePlanRuns(
  plan: plans.Plan,
  { join }: { join?: () => void } = {},
): { runs: ActionRuns; sheets: ReactNode } {
  const answers = useMyAnswer(plan);
  const wayThere = useWayThere(wayToPlan(plan));
  const share = useShareSheet(
    { type: common.SubjectType.PLAN, id: plan.id },
    { title: plan.title, as: plan.community && "communityPlan" },
  );
  return {
    runs: {
      joinCommunity: join,
      join: answers.choices.map(({ rsvp, key, emoji, label }) => ({
        key: `rsvp-${key}`,
        label,
        icon: <Text className="text-xl">{emoji}</Text>,
        onPress: () => answers.give({ rsvp }),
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

const UNREAD: Offers = { front: [], more: [], own: [] };

interface Drawn {
  plan: plans.Plan;
  surface: Surface;
  children(offers: Offers, runs: ActionRuns): ReactNode;
}

/**
 * What can be done with a plan where it is not its own page, drawn by `children`; while the
 * community whose plan it is, which decides it, is still read, they draw their room with nothing in it.
 */
export function PlanActions(drawn: Drawn) {
  const { data: c } = usePlanCommunity(drawn.plan);
  if (!drawn.plan.community) return <Actions {...drawn} />;
  return c ? <InCommunity community={c} {...drawn} /> : drawn.children(UNREAD, {});
}

function InCommunity({ community: c, ...drawn }: Drawn & { community: community.Community }) {
  const joining = useJoin(c);
  return (
    <>
      <Actions community={c} join={joining.press} {...drawn} />
      {joining.sheet}
    </>
  );
}

function Actions({
  plan,
  surface,
  community: c,
  join,
  children,
}: Drawn & { community?: community.Community; join?: () => void }) {
  const { runs, sheets } = usePlanRuns(plan, { join });
  return (
    <>
      {children(planOffers(plan, surface, c), runs)}
      {sheets}
    </>
  );
}

/** The plan's actions at the foot of a card of it. */
export function PlanActionRow({ plan }: { plan: plans.Plan }) {
  return (
    <PlanActions plan={plan} surface="row">
      {(shown, runs) => <ActionRow offers={shown} about={plan.title} runs={runs} />}
    </PlanActions>
  );
}
