import { mayHaveOwnLink } from "@tokuly/core/links/names";
import { type ReactNode, Suspense } from "react";
import { onDemand } from "#/components/on-demand";
import { LinkCardPending } from "#/features/engagement";
import type { MiniAppCardProps } from "./link-card";

// The card's code, and the link finder with it, load with the first text that names this app's address.
const FirstMiniAppCard = onDemand(
  () => import("./link-card").then((module) => module.FirstMiniAppCard),
  "nothing",
);

/**
 * The card under a text (a chat message, a community's post): that of the first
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
