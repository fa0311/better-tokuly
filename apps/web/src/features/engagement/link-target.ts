import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  changedLinkTarget,
  type LinkCard,
  linkCardTopic,
  linkTargetKeys,
  linkTargetLoader,
  namedLink,
  textInLine,
  toLinkCard,
} from "@tokuly/core/link-cards";
import { firstOwnLink } from "@tokuly/core/links";
import { reread } from "@tokuly/core/query";
import { useEffect } from "react";
import { useNameOf } from "#/components/identity";
import i18n from "#/lib/i18n";
import { readFailed } from "#/lib/read-failed";
import { realtime } from "#/lib/realtime";
import { useTranslation } from "#/lib/use-translation";
import { engagementClient } from "./api";
import { useCardTopic } from "./live";

/** The links of one moment (a conversation opening, a timeline page) are asked for together. */
const loadLinkTarget = linkTargetLoader(engagementClient);

/** Reads what a link to this app names; nothing is asked without one. */
export function useLinkTarget(url: string | undefined) {
  return useQuery({
    queryKey: linkTargetKeys.target(url ?? ""),
    queryFn: () => loadLinkTarget(url ?? ""),
    enabled: Boolean(url),
    // What no event tells (an event starting by the clock) is right the next time the card is shown.
    staleTime: 60_000,
  });
}

/** The card of a read link, as the viewer may see it; `undefined` while it is on its way. */
export function linkCardOf(query: ReturnType<typeof useLinkTarget>): LinkCard | undefined {
  if (readFailed(query)) return { status: "plain" };
  return query.isSuccess ? toLinkCard(query.data) : undefined;
}

/**
 * A text on one line, as a quote shows it: its first link to one of this app's own things reads as
 * what it names. Chat has its own (`features/chat/named-link.ts`), which asks nothing about a
 * secret talk and knows mini apps.
 */
export function useTextInLine(text: string): string {
  // The words are in this namespace; the line is drawn again when they arrive.
  useTranslation("engagement");
  const nameOf = useNameOf();
  const url = firstOwnLink(text, window.location.origin);
  const target = useLinkTarget(url);
  return textInLine(text, url ? namedLink(i18n, url, linkCardOf(target), nameOf) : undefined);
}

/**
 * Keeps the state of a card on screen right (`docs/domains/engagement.md`,
 * "Links to things"): its thing's topic is followed while it is to come or on,
 * and whatever tells of a change to it has the link read again.
 */
export function useLinkCardLive(url: string, card: LinkCard | undefined): void {
  const queryClient = useQueryClient();
  const timed = card?.status === "available" && card.state ? card.subject.id : undefined;
  const readAgain = () => void reread(queryClient, [linkTargetKeys.target(url)]);
  useCardTopic(linkCardTopic(card), readAgain);
  useEffect(() => {
    if (!timed) return;
    return realtime().onFrame((frame) => {
      if (changedLinkTarget(frame.body) === timed)
        void reread(queryClient, [linkTargetKeys.target(url)]);
    });
  }, [queryClient, url, timed]);
}
