import { useQuery } from "@tanstack/react-query";
import {
  type LinkCard,
  linkTargetKeys,
  linkTargetLoader,
  toLinkCard,
} from "@tokuly/core/link-cards";
import { engagementClient } from "./api";

/** The links of one moment (a conversation opening, a timeline page) are asked for together. */
const loadLinkTarget = linkTargetLoader(engagementClient);

/** Reads what a link to this app names; nothing is asked without one. */
export function useLinkTarget(url: string | undefined) {
  return useQuery({
    queryKey: linkTargetKeys.target(url ?? ""),
    queryFn: () => loadLinkTarget(url ?? ""),
    enabled: Boolean(url),
    // A stream goes on air and ends; a minute is fresh enough for a card.
    staleTime: 60_000,
  });
}

/** The card of a read link, as the viewer may see it; `undefined` while it is on its way. */
export function linkCardOf(query: ReturnType<typeof useLinkTarget>): LinkCard | undefined {
  if (query.isError) return { status: "plain" };
  return query.isSuccess ? toLinkCard(query.data) : undefined;
}
