import { mayHaveOwnLink } from "@tokuly/core/links/names";
import { firstMiniAppOf } from "@tokuly/core/miniapps/link";
import { type ReactNode, Suspense } from "react";
import { onDemand } from "#/components/on-demand";
import { LinkCardPending } from "#/features/engagement";
import type { MiniAppCardProps } from "./link-card";

// The card's code, and the link finder with it, load with the first text that names this app's address.
const FirstMiniAppCard = onDemand(
  () => import("./link-card").then((module) => module.FirstMiniAppCard),
  "nothing",
);

const MiniAppLinkCard = onDemand(
  () => import("./link-card").then((module) => module.MiniAppLinkCard),
  "nothing",
);

/**
 * The card under a text (a chat message, a community's post, a bio): that of the first
 * mini app it links to, or `otherwise` for a text that links to none.
 */
export function TextMiniAppCard(
  props: { text: string; otherwise: ReactNode } & MiniAppCardProps,
): ReactNode {
  if (!mayHaveOwnLink(props.text, window.location.origin)) return props.otherwise;
  return (
    <Suspense fallback={<LinkCardPending className={props.className} />}>
      <FirstMiniAppCard {...props} />
    </Suspense>
  );
}

/** The card under a list of links (a profile's): that of the first mini app among them, if there is one. */
export function LinksMiniAppCard({
  urls,
  ...card
}: { urls: readonly string[] } & MiniAppCardProps): ReactNode {
  const link = firstMiniAppOf(urls, window.location.origin);
  return (
    link && (
      <Suspense fallback={<LinkCardPending className={card.className} />}>
        <MiniAppLinkCard link={link} {...card} />
      </Suspense>
    )
  );
}
