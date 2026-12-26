import type { media } from "@tokuly/api";
import { actedLink, embedOf } from "@tokuly/core/link-cards";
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

const SiteCardContent = onDemand(
  () => import("./site-card").then((module) => module.SiteCardContent),
  "nothing",
);
const ReadSiteCardContent = onDemand(
  () => import("./site-card").then((module) => module.ReadSiteCardContent),
  "nothing",
);

/**
 * The card of a link to another site, under a message or a note: there with the text, in the size
 * its address gives it (`SITE_CARD` of `@tokuly/core/link-cards`). Nothing in it, and nothing that
 * arrives later, its own code included, changes that size. `read` is for a text whose changes
 * nobody pushes: what its site was not asked for yet is read by whoever sees it.
 */
export function SiteCard({
  preview,
  read = false,
  className,
}: {
  preview: media.LinkPreview;
  read?: boolean;
  className?: string;
}): ReactNode {
  const Content = read ? ReadSiteCardContent : SiteCardContent;
  const embed = embedOf(preview.url);
  const size = !embed ? "h-20" : embed.provider === "youtube" ? "aspect-video" : "h-[152px]";
  return (
    <div className={cn("w-80 max-w-full", size, className)}>
      <Suspense fallback={<Skeleton className="size-full rounded-2xl" />}>
        <Content preview={preview} />
      </Suspense>
    </div>
  );
}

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

/** `LinkCard` for one link, loaded when it is first drawn; its room shows meanwhile. */
export function LinkCard(props: LinkCardProps): ReactNode {
  return (
    <Suspense fallback={props.pending ?? <LinkCardPending className={props.className} />}>
      <Card {...props} />
    </Suspense>
  );
}

/**
 * The card of the first link in `text` that points at one of this app's own
 * things; when the text has none, the card of `preview`, its first link to
 * another site. For every text people write: messages, notes, replies,
 * comments, threads, plans, bios, answers. `fallback` is for texts whose
 * changes are pushed (messages, notes), which draw `SiteCard` themselves.
 */
export function TextLinkCard({
  text,
  preview,
  fallback: own,
  ...card
}: {
  text: string;
  preview?: media.LinkPreview;
  fallback?: ReactNode;
} & Omit<LinkCardProps, "url">): ReactNode {
  const fallback =
    own ?? (preview ? <SiteCard read preview={preview} className={card.className} /> : null);
  // Most texts hold no address of this app: those cost one string search and load nothing.
  if (!mayHaveOwnLink(text, window.location.origin)) return fallback;
  return (
    <Suspense fallback={card.pending ?? <LinkCardPending className={card.className} />}>
      <FirstLinkCard text={text} fallback={fallback} {...card} />
    </Suspense>
  );
}
