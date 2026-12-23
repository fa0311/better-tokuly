import { useQuery } from "@tanstack/react-query";
import { SUBJECT_TYPE_EMOJI } from "@tokuly/core/engagement";
import {
  type LinkCard as Card,
  linkTargetKeys,
  linkTargetLoader,
  toLinkCard,
} from "@tokuly/core/link-cards";
import { firstOwnLink } from "@tokuly/core/links";
import { ChevronRight } from "lucide-react";
import { type ReactNode, useState } from "react";
import { UserFace, UserHandle, UserName } from "#/components/identity";
import { cn } from "#/lib/cn";
import { useHold } from "#/lib/hold";
import { useTranslation } from "#/lib/use-translation";
import { engagementClient } from "./api";
import { useOpenPath } from "./open-path";

/** The links of one moment (a conversation opening, a timeline page) are asked for together. */
const loadLinkTarget = linkTargetLoader(engagementClient);

/** What a link to this app names, as the viewer may see it. */
export function useLinkCard(url: string | undefined): Card | undefined {
  const query = useQuery({
    queryKey: linkTargetKeys.target(url ?? ""),
    queryFn: () => loadLinkTarget(url ?? ""),
    enabled: Boolean(url),
    // A stream goes on air and ends; a minute is fresh enough for a card.
    staleTime: 60_000,
  });
  useHold(query);
  if (query.isError) return { status: "plain" };
  return query.isSuccess ? toLinkCard(query.data) : undefined;
}

export interface LinkCardProps {
  /** An address of this app, as written in a text. */
  url: string;
  /** Shown when the link names no thing, and while that is not known yet (the preview of any link). */
  fallback?: ReactNode;
  /** Opens the page (default: this app's router). */
  onOpen?(url: string): void;
  className?: string;
}

const FRAME =
  "flex w-80 max-w-full items-center gap-3 rounded-2xl border-2 bg-surface p-3 text-left text-ink";

/**
 * The card of a link to one of this app's own things (a note, a video, a
 * place, a profile, a plan…), under any text that links to it: who it is by
 * where the thing has a byline, its picture, what it is, its title and what
 * is going on with it. It follows the viewer's access, not the sender's: a
 * thing the viewer may not see, or that is gone, says only that.
 *
 *   <LinkCard url="https://…/notes/…" fallback={<Preview />} />
 */
export function LinkCard({ url, fallback = null, onOpen, className }: LinkCardProps) {
  const { t } = useTranslation("engagement");
  const openPath = useOpenPath();
  const card = useLinkCard(url);
  const [imageFailed, setImageFailed] = useState(false);
  if (!card || card.status === "plain") return fallback;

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
  const person = card.kind === "user" && card.owner;
  const image = imageFailed ? "" : card.imageUrl;
  return (
    <button
      type="button"
      onClick={() => (onOpen ?? openPath)(url)}
      aria-label={t("link.open", { title: person ? kind : `${kind} ${title}` })}
      className={cn(FRAME, "pressable border-line hover:border-ink-faint", className)}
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
          {SUBJECT_TYPE_EMOJI[card.kind]}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-center gap-1.5 text-[11px] font-black text-brand">
          <span className="truncate">{kind}</span>
          {card.state && <StateBadge state={card.state} />}
        </span>
        {person ? (
          <>
            <UserName user={person} link={false} className="font-black" />
            <UserHandle user={person} />
          </>
        ) : (
          <>
            <span className="line-clamp-2 text-sm font-black leading-snug">{title}</span>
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
    </button>
  );
}

function StateBadge({
  state,
}: {
  state: NonNullable<Extract<Card, { status: "available" }>["state"]>;
}) {
  const { t } = useTranslation("engagement");
  return (
    <span
      className={cn(
        "shrink-0 rounded-full px-1.5 py-px text-[10px] font-black",
        state === "onAir" ? "bg-coral text-white" : "bg-surface-3 text-ink-soft",
      )}
    >
      {t(`link.state.${state}`)}
    </span>
  );
}

/** `LinkCard` of the first link in `text` that is an address of this app (`TextLinkCard` loads it). */
export function FirstLinkCard({
  text,
  ...card
}: { text: string } & Omit<LinkCardProps, "url">): ReactNode {
  const url = firstOwnLink(text, window.location.origin);
  return url ? <LinkCard url={url} {...card} /> : (card.fallback ?? null);
}
