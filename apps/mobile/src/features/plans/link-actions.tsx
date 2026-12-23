import type { LinkActions, LinkActionsProps } from "#/seams/link-actions";
import { usePlan } from "./data";
import { PlanActionRow } from "./plan-actions";

/** A plan's actions under its card in a conversation. */
function PlanLinkActions({ id }: LinkActionsProps) {
  const { data: plan } = usePlan(id);
  return plan ? <PlanActionRow plan={plan} /> : null;
}

export default { plan: PlanLinkActions } satisfies LinkActions;
