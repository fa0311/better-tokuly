import type { BadgeSources } from "#/seams/badges";
import { useFlameSummary, useInboxCounts } from "./data";

/** `ask`: unread questions, plus flames not looked at yet. */
export default {
  ask: () => (useInboxCounts().data?.unread ?? 0) + (useFlameSummary().data?.unseen ?? 0),
} satisfies BadgeSources;
