import type { community, plans } from "@tokuly/api";
import { type Client, type Offers, offers, type Subjects, type Surface } from "../actions";

/** A plan as the subject of what can be done with it (`../actions`). */
export const planSubject = (plan: plans.Plan): Subjects["plan"] => ({
  id: plan.id,
  at: plan.place?.location,
  called: plan.place?.name,
});

/** What can be done with a plan. `whose`: the community whose plan it is, which says who answers it. */
export const planOffers = (
  plan: plans.Plan,
  whose: community.Community | undefined,
  where: { surface: Surface; client: Client },
): Offers =>
  offers(
    "plan",
    planSubject(plan),
    {
      myRole: plan.myRole,
      myRsvp: plan.myRsvp,
      status: plan.status,
      over: plan.over,
      community: whose && { viewer: whose.viewer, visibility: whose.visibility, now: Date.now() },
    },
    where,
  );
