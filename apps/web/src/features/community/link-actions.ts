import { onDemand } from "#/components/on-demand";
import type { LinkActions } from "#/seams/link-actions";

export default {
  communityEvent: onDemand(
    () => import("./event-link-actions").then((module) => module.EventLinkActions),
    "nothing",
  ),
} satisfies LinkActions;
