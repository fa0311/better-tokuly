import type { engagement } from "@tokuly/api";
import type { Subject } from "@tokuly/core/engagement";
import {
  actedLink,
  askedDays,
  type LinkCardState,
  linkCardOf,
  linkStateKey,
  type LinkCard as NamedCard,
} from "@tokuly/core/link-cards";
import { firstOwnLink } from "@tokuly/core/links";
import { ChevronRight } from "lucide-react";
import { type ReactNode, Suspense, useState } from "react";
import { UserFace, UserHandle, UserName } from "#/components/identity";
import { accountTimeZone } from "#/lib/account-time";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { LINK_ACTIONS } from "#/seams/link-actions";
import { useLinkCardLive, useLinkTarget } from "./link-target";
import { useOpenPath } from "./open-path";
import { useShowOnMap } from "./show-on-map";
import { OwnPageCard } from "./site-card";
import { LinkCardPending } from "./text-link-card";

/** What a link to this app names, as the viewer may see it. */
export function useLinkCard(url: string | undefined): NamedCard | undefined {
  const query = useLinkTarget(url);
  return linkCardOf(query);
}

export interface LinkCardProps {
  /** An address of this app, as written in a text. */
  url: string;
  /** Shown until it is known what the link names (default: the room of a card). */
  pending?: ReactNode;
  /** Opens the page (default: this app's router). */
  onOpen?(url: string): void;
  /** Called as the card takes the person to another page: what stands over the page (a story) closes. */
  onLeave?(): void;
  /** In a conversation: a plan's and an event's card has what can be done with it under it. */
  actions?: boolean;
  className?: string;
}

// One height for every card and for the room kept while it loads (`LinkCardPending`).
const FRAME =
  "flex min-h-28 w-80 max-w-full items-center gap-3 rounded-2xl border-2 bg-surface p-3 text-left text-ink";

/**
 * The card of a link to one of this app's own things (a note, a video, a
 * place, a profile, a plan…), under any text that links to it: who it is by
 * where the thing has a byline, its picture, what it is, its title and what
 * is going on with it. It follows the viewer's access, not the sender's: a
 * thing the viewer may not see, or that is gone, says only that.
 *
 * An address that names none (a page of the app) has its own card, in the same room.
 *
 *   <LinkCard url="https://…/notes/…" />
 */
export function LinkCard({ actions, className, ...props }: LinkCardProps) {
  const card = useLinkCard(props.url);
  const acted = actions ? actedLink(props.url) : undefined;
  if (!acted) return <Card {...props} className={className} />;
  const Actions = card?.status === "available" ? LINK_ACTIONS[acted] : undefined;
  return (
    <div className={cn("flex w-80 max-w-full flex-col gap-2", className)}>
      {/* The same card before and after its read: another one would read again what could not be read, without end. */}
      <Card {...props} pending={<LinkCardPending />} />
      <div className="h-11">
        {Actions && card?.status === "available" && (
          <Suspense fallback={null}>
            <Actions id={card.subject.id} />
          </Suspense>
        )}
      </div>
    </div>
  );
}

/**
 * The days a date poll asks and how many answered. The poll's title has one line and these are set close, so that the
 * card keeps its height where a phone leaves it little width.
 */
function AskedDates({ asked }: { asked: engagement.AskedDates }) {
  const { t, i18n } = useTranslation("engagement");
  return (
    <span
      className="mt-0.5 block text-xs leading-[15px] font-bold text-ink-soft"
      data-testid="link-card-asked"
    >
      <span className="line-clamp-2">{askedDays(asked, i18n.language, accountTimeZone())}</span>
      <span className="block truncate">
        {t("link.answered", { answered: asked.answeredCount, total: asked.participantCount })}
      </span>
    </span>
  );
}

function Card({
  url,
  className,
  pending = <LinkCardPending className={className} />,
  onOpen,
  onLeave,
}: Omit<LinkCardProps, "actions">) {
  const { t } = useTranslation("engagement");
  const openPath = useOpenPath();
  const open = (page: string) => {
    onLeave?.();
    (onOpen ?? openPath)(page);
  };
  const card = useLinkCard(url);
  useLinkCardLive(url, card);
  const [imageFailed, setImageFailed] = useState(false);
  if (!card) return pending;
  if (card.status === "plain") return <OwnPageCard url={url} className={className} onOpen={open} />;

  if (card.status === "unavailable") {
    return (
      <div
        className={cn(FRAME, "border-dashed border-line text-ink-soft", className)}
        data-testid="link-card"
        data-status="unavailable"
      >
        <span className="text-2xl" aria-hidden>
          🫥
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-black">{t("link.unavailable")}</span>
          <span className="block text-xs text-ink-faint">{t("link.unavailableHint")}</span>
        </span>
      </div>
    );
  }

  const kind = t(`subjects.${card.kind}`);
  const title = card.title || t("subjects.untitled");
  const state = linkStateKey(card);
  const person = card.kind === "user" && card.owner;
  const image = imageFailed ? "" : card.imageUrl;
  return (
    <div className={cn("relative w-80 max-w-full", className)}>
      <button
        type="button"
        onClick={() => open(url)}
        aria-label={t("link.open", {
          title: person ? kind : [kind, title, state && t(state)].filter(Boolean).join(" "),
        })}
        className={cn(FRAME, "pressable relative w-full border-line hover:border-ink-faint")}
        data-testid="link-card"
        data-status="available"
        data-kind={card.kind}
      >
        {/* Own layout, not UserRow or UserByline: the whole card is one link, and a picture or a face takes the same slot. */}
        {person ? (
          <UserFace user={person} link={false} size="md" />
        ) : image ? (
          <img
            src={image}
            alt=""
            loading="lazy"
            className="size-14 shrink-0 rounded-xl border-2 border-line object-cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span
            aria-hidden
            className="grid size-14 shrink-0 place-items-center rounded-xl border-2 border-line bg-surface-2 text-2xl"
          >
            {card.emoji}
          </span>
        )}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[11px] leading-4 font-black text-brand">{kind}</span>
          {person ? (
            <>
              <UserName user={person} link={false} className="font-black" />
              <UserHandle user={person} />
            </>
          ) : (
            <>
              <span
                className={cn(
                  "text-sm font-black leading-snug",
                  card.askedDates ? "truncate" : "line-clamp-2",
                )}
              >
                {title}
              </span>
              {card.askedDates && <AskedDates asked={card.askedDates} />}
              {card.owner && (
                <span className="mt-0.5 flex min-w-0 items-center gap-1 text-xs text-ink-soft">
                  <UserFace user={card.owner} link={false} size="xs" />
                  <UserName user={card.owner} link={false} className="truncate" />
                </span>
              )}
            </>
          )}
        </span>
        <ChevronRight className="size-5 shrink-0 text-ink-faint" aria-hidden />
        {state && <StateBadge state={card.state} words={t(state)} />}
      </button>
      <OnMapButton subject={card.subject} onLeave={onLeave} />
    </div>
  );
}

/** A post on the map opens there too: under the arrow, where the card has nothing else. */
function OnMapButton({ subject, onLeave }: { subject: Subject; onLeave?(): void }) {
  const [entry] = useShowOnMap(subject);
  if (!entry) return null;
  return (
    <button
      type="button"
      onClick={() => {
        onLeave?.();
        entry.onSelect();
      }}
      aria-label={entry.label}
      title={entry.label}
      className="pressable absolute right-0 bottom-0 grid size-11 place-items-center rounded-xl text-brand [&_svg]:size-5"
      data-testid="link-card-on-map"
    >
      {entry.icon}
    </button>
  );
}

/** In the corner of the card, out of the way of its text: a state that comes or goes moves nothing. */
function StateBadge({ state, words }: { state?: LinkCardState; words: string }) {
  return (
    <span
      className={cn(
        "absolute top-2 right-2 rounded-full px-1.5 py-px text-[10px] font-black",
        state === "onAir" ? "bg-coral text-[#17122b]" : "bg-surface-3 text-ink-soft",
      )}
      data-testid="link-card-state"
      data-state={state}
    >
      {words}
    </span>
  );
}

/** `LinkCard` of the first link in `text` that is an address of this app (`TextLinkCard` loads it). */
export function FirstLinkCard({
  text,
  fallback = null,
  ...card
}: { text: string; fallback?: ReactNode } & Omit<LinkCardProps, "url">): ReactNode {
  const url = firstOwnLink(text, window.location.origin);
  return url ? <LinkCard url={url} {...card} /> : fallback;
}
