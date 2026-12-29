import { useQuery } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { common, type community, type plans } from "@tokuly/api";
import { type Offers, offers, type Subjects, type Surface } from "@tokuly/core/actions";
import { communityQueries } from "@tokuly/core/community";
import { wayToPlan } from "@tokuly/core/plans";
import type { ReactNode } from "react";
import { commentsAt } from "#/features/comments";
import { communityClient } from "#/features/community/api";
import { useJoin } from "#/features/community/join";
import { ActionRow, type ActionRuns, useShareEntries, useWayThere } from "#/features/engagement";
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
    { surface, client: "web" },
  );

/** The community whose plan it is; nothing is asked for one among friends. */
export function usePlanCommunity(plan: plans.Plan | null | undefined) {
  const handle = plan?.community?.handle ?? "";
  return useQuery({
    ...communityQueries.community(communityClient, handle),
    enabled: handle !== "",
  });
}

/** What a plan's actions do, wherever it is shown; render `sheets` once beside them. */
export function usePlanRuns(
  plan: plans.Plan,
  { comments, join }: { comments?: () => void; join?: () => void } = {},
): { runs: ActionRuns; sheets: ReactNode } {
  const router = useRouter();
  const answers = useMyAnswer(plan);
  const wayThere = useWayThere(wayToPlan(plan));
  const share = useShareEntries(
    { type: common.SubjectType.PLAN, id: plan.id },
    { title: plan.title, as: plan.community && "communityPlan" },
  );
  return {
    runs: {
      joinCommunity: join,
      join: answers.choices.map(({ rsvp, key, emoji, label }) => ({
        id: key,
        label,
        icon: <span aria-hidden>{emoji}</span>,
        onSelect: () => answers.give({ rsvp }),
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
      {joining.dialogs}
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
export function PlanActionRow({ plan, className }: { plan: plans.Plan; className?: string }) {
  return (
    <PlanActions plan={plan} surface="row">
      {(shown, runs) => (
        <ActionRow offers={shown} about={plan.title} runs={runs} className={className} />
      )}
    </PlanActions>
  );
}
