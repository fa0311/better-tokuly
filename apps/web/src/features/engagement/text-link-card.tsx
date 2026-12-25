import { useQuery } from "@tanstack/react-query";
import { media } from "@tokuly/api";
import { actedLink, embedOf, pendingPreviewQuery } from "@tokuly/core/link-cards";
import { mayHaveOwnLink } from "@tokuly/core/links/names";
import { type ReactNode, Suspense } from "react";
import { onDemand } from "#/components/on-demand";
import { Skeleton } from "#/components/ui/page";
import { api } from "#/lib/api";
import { cn } from "#/lib/cn";
import { useMe } from "#/stores/session";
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

/**
 * The card of a link to another site, under a message or a note: there with the text, in the size
 * its address gives it (`SITE_CARD` of `@tokuly/core/link-cards`). Nothing in it, and nothing that
 * arrives later, its own code included, changes that size.
 */
export function SiteCard({
  preview,
  className,
}: {
  preview: media.LinkPreview;
  className?: string;
}): ReactNode {
  const embed = embedOf(preview.url);
  const size = !embed ? "h-20" : embed.provider === "youtube" ? "aspect-video" : "h-[152px]";
  return (
    <div className={cn("w-80 max-w-full", size, className)}>
      <Suspense fallback={<Skeleton className="size-full rounded-2xl" />}>
        <SiteCardContent preview={preview} />
      </Suspense>
    </div>
  );
}

/**
 * `SiteCard` for a text whose changes nobody pushes: a preview that came before its site was asked
 * is read once, by whoever is signed in, and fills the card in place.
 */
function ReadSiteCard({ preview, className }: { preview: media.LinkPreview; className?: string }) {
  const signedIn = Boolean(useMe());
  const pending = preview.state === media.LinkPreviewState.PENDING;
  const { data } = useQuery({
    ...pendingPreviewQuery(() => api().service(media.MediaService), preview.url),
    enabled: pending && signedIn,
  });
  return <SiteCard preview={(pending && data) || preview} className={className} />;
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
    own ?? (preview ? <ReadSiteCard preview={preview} className={card.className} /> : null);
  // Most texts hold no address of this app: those cost one string search and load nothing.
  if (!mayHaveOwnLink(text, window.location.origin)) return fallback;
  return (
    <Suspense fallback={card.pending ?? <LinkCardPending className={card.className} />}>
      <FirstLinkCard text={text} fallback={fallback} {...card} />
    </Suspense>
  );
}
