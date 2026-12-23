import { onDemand } from "#/components/on-demand";
import type { LinkActions } from "#/seams/link-actions";

export default {
  plan: onDemand(
    () => import("./plan/plan-link-actions").then((module) => module.PlanLinkActions),
    "nothing",
  ),
} satisfies LinkActions;
