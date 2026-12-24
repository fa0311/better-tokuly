import { actedLink } from "@tokuly/core/link-cards";
import { mayHaveOwnLink } from "@tokuly/core/links/names";
import { type ReactNode, Suspense } from "react";
import { onDemand } from "#/components/on-demand";
import { Skeleton } from "#/components/ui/page";
import { cn } from "#/lib/cn";
import type { LinkCardProps } from "./link-card";

// The card's code, and the link finder with it, load with the first text that names this app's address.
const Card = onDemand(() => import("./link-card").then((module) => module.LinkCard), "nothing");
const FirstLinkCard = onDemand(
  () => import("./link-card").then((module) => module.FirstLinkCard),
  "nothing",
);

/**
 * The room of a card whose link is being read (`pending` of `LinkCard`), as large as every card;
 * `actionsOf` is the link of one with `actions`, whose row has its room too.
 */
export function LinkCardPending({
  actionsOf,
  className,
}: {
  actionsOf?: string;
  className?: string;
}): ReactNode {
  const card = <Skeleton className={cn("h-28 w-80 max-w-full rounded-2xl", className)} />;
  return actionsOf && actedLink(actionsOf) ? <div className="pb-13">{card}</div> : card;
}

/** `LinkCard` for one link, loaded when it is first drawn; `fallback` shows meanwhile. */
export function LinkCard(props: LinkCardProps): ReactNode {
  return (
    <Suspense fallback={props.pending ?? <LinkCardPending className={props.className} />}>
      <Card {...props} />
    </Suspense>
  );
}

/**
 * The card of the first link in `text` that points at one of this app's own
 * things; `fallback` (or nothing) when the text has none. For every text
 * people write: messages, notes, replies, comments, threads, plans, bios,
 * answers.
 */
export function TextLinkCard({
  text,
  ...card
}: { text: string } & Omit<LinkCardProps, "url">): ReactNode {
  // Most texts hold no address of this app: those cost one string search and load nothing.
  if (!mayHaveOwnLink(text, window.location.origin)) return card.fallback ?? null;
  return (
    <Suspense fallback={card.pending ?? <LinkCardPending className={card.className} />}>
      <FirstLinkCard text={text} {...card} />
    </Suspense>
  );
}
