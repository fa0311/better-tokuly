import type { BadgeSources } from "#/seams/badges";
import { useInvitations } from "./data";

/** `spaces`: invitations to hangouts that wait for an answer. */
export default {
  spaces: () => useInvitations().data?.length ?? 0,
} satisfies BadgeSources;
