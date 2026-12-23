import type { LinkActionsProps } from "#/seams/link-actions";
import { usePlan } from "../api";
import { PlanActionRow } from "./actions";

/** A plan's actions under its card in a conversation. */
export function PlanLinkActions({ id }: LinkActionsProps) {
  const { data: plan } = usePlan(id);
  return plan ? <PlanActionRow plan={plan} /> : null;
}
