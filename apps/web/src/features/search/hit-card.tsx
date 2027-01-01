import { search } from "@tokuly/api";
import { drawn } from "@tokuly/core/icons";
import {
  extraFlag,
  extraNumber,
  extraText,
  type HitExtra,
  hitExtra,
  hitFacts,
  isOnNow,
  titledPerson,
} from "@tokuly/core/search";
import { FACT_ICON_SHAPES, hasFactIcon } from "@tokuly/core/search/looks";
import { createLucideIcon, EyeOff, ListVideo } from "lucide-react";
import { Fragment } from "react";
import {
  BotMark,
  UserName,
  useHandleOf,
  useIdentity,
  useNameOf,
  VerifiedMark,
} from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Coins } from "#/components/ui/coins";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { AppLink } from "./app-link";
import { formatDuration } from "./format";
import { Segments } from "./highlight";
import { hitHref } from "./hit-href";
import { KindTile } from "./kind-icon";

const K = search.SearchKind;

/** One search result as a compact card that links to its subject. Every kind has its own face. */
export function HitCard({ hit, className }: { hit: search.SearchHit; className?: string }) {
  const extra = hitExtra(hit);
  return (
    <AppLink
      href={hitHref(hit)}
      data-testid="search-hit"
      data-kind={search.SearchKind[hit.kind]}
      className={cn(
        "flex min-w-0 gap-3 rounded-2xl border-2 border-line bg-surface p-3 transition-colors hover:border-ink-faint",
        className,
      )}
    >
      <Face hit={hit} extra={extra} />
    </AppLink>
  );
}

function Face({ hit, extra }: { hit: search.SearchHit; extra: HitExtra }) {
  switch (hit.kind) {
    case K.USER:
      return <PersonFace hit={hit} extra={extra} />;
    case K.CHANNEL:
      return <ChannelFace hit={hit} extra={extra} />;
    case K.NOTE:
      return <NoteFace hit={hit} extra={extra} />;
    case K.VIDEO:
    case K.SHORT:
    case K.LIVE:
    case K.CLIP:
    case K.PLAYLIST:
      return <MediaFace hit={hit} extra={extra} />;
    case K.STAMP_PACK:
      return <PackFace hit={hit} extra={extra} />;
    case K.HASHTAG:
      return <HashtagFace hit={hit} extra={extra} />;
    case K.PLACE:
      return <PlaceFace hit={hit} extra={extra} />;
    case K.ANSWER:
      return <AnswerFace hit={hit} extra={extra} />;
    case K.EMOJI:
      return <EmojiFace hit={hit} extra={extra} />;
    case K.COMMUNITY:
      return <CommunityFace hit={hit} extra={extra} />;
    case K.THREAD:
      return <ThreadFace hit={hit} extra={extra} />;
    case K.SPACE:
      return <SpaceFace hit={hit} extra={extra} />;
    default:
      return <ArticleFace hit={hit} extra={extra} />;
  }
}

interface FaceProps {
  hit: search.SearchHit;
  extra: HitExtra;
}

function Title({
  hit,
  className,
}: {
  hit: Pick<search.SearchHit, "title" | "titleSegments">;
  className?: string;
}) {
  return (
    <Segments
      segments={hit.titleSegments}
      fallback={hit.title}
      className={cn("font-black break-words", className)}
    />
  );
}

function Snippet({ hit, lines = 2 }: { hit: search.SearchHit; lines?: 1 | 2 | 3 }) {
  if (hit.snippet.length === 0) return null;
  return (
    <Segments
      segments={hit.snippet}
      className={cn(
        "text-sm leading-snug break-words text-ink-soft",
        lines === 1 ? "line-clamp-1" : lines === 2 ? "line-clamp-2" : "line-clamp-3",
      )}
    />
  );
}

const FACT_ICONS = drawn(createLucideIcon, FACT_ICON_SHAPES);

/** What is said of a result, of everything `hitFacts` knows of its kind. */
function Meta({ hit, strong = false }: { hit: search.SearchHit; strong?: boolean }) {
  const { i18n } = useTranslation("search");
  const nameOf = useNameOf();
  const handleOf = useHandleOf();
  const facts = hitFacts(hit, { i18n, nameOf, handleOf });
  if (facts.length === 0) return null;
  return (
    <span className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-xs text-ink-soft">
      {facts.map(({ id, text }, index) => {
        const Icon = hasFactIcon(id) ? FACT_ICONS[id] : undefined;
        return (
          <Fragment key={`${id}:${index}`}>
            {index > 0 && !Icon && <span aria-hidden>·</span>}
            {Icon ? (
              <span className="inline-flex items-center gap-0.5">
                <Icon className="size-3.5" />
                {text}
              </span>
            ) : id === "author" && hit.owner && text === nameOf({ user: hit.owner }) ? (
              <UserName
                user={hit.owner}
                link={false}
                className={strong ? "font-bold text-ink" : undefined}
              />
            ) : (
              <span
                className={cn(
                  id === "age" || id === "size" ? "shrink-0" : "truncate",
                  strong && id === "author" && "font-bold text-ink",
                )}
              >
                {text}
              </span>
            )}
          </Fragment>
        );
      })}
    </span>
  );
}

function PersonFace({ hit, extra }: FaceProps) {
  const owner = useIdentity({ user: hit.owner });
  return (
    <>
      {hit.owner ? <Avatar user={hit.owner} outlined /> : <KindTile kind={hit.kind} />}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex min-w-0 items-center gap-1">
          <Title hit={titledPerson(hit, owner?.name)} className="truncate" />
          {(owner?.verified ?? extraFlag(extra, "verified")) && <VerifiedMark />}
          {owner?.bot && <BotMark />}
        </span>
        <Meta hit={hit} />
        <Snippet hit={hit} />
      </span>
    </>
  );
}

function ChannelFace({ hit, extra }: FaceProps) {
  return (
    <>
      {hit.imageUrl ? (
        <img
          src={hit.imageUrl}
          alt=""
          className="size-11 shrink-0 rounded-full border-2 border-ink bg-surface-3 object-cover"
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      ) : (
        <KindTile kind={hit.kind} className="rounded-full" />
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex min-w-0 items-center gap-1">
          <Title hit={hit} className="truncate" />
          {extraFlag(extra, "verified") && <VerifiedMark />}
        </span>
        <Meta hit={hit} />
        <Snippet hit={hit} />
      </span>
    </>
  );
}

function NoteFace({ hit, extra }: FaceProps) {
  const { t } = useTranslation("search");
  const author = hit.owner;
  const hidden = extraFlag(extra, "content_warning");
  return (
    <>
      {author ? (
        <Avatar user={author} size="sm" />
      ) : (
        <KindTile kind={hit.kind} className="size-8 rounded-[0.6rem]" iconClassName="size-4" />
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <Meta hit={hit} strong />
        {hit.snippet.length > 0 ? (
          <Segments
            segments={hit.snippet}
            className="line-clamp-3 text-[15px] leading-snug break-words"
          />
        ) : (
          <Title hit={hit} className="line-clamp-3 text-[15px] leading-snug font-normal" />
        )}
        {hidden && (
          <span className="mt-0.5 inline-flex w-fit items-center gap-1 rounded-full bg-surface-2 px-2 py-0.5 text-xs font-bold text-ink-soft">
            <EyeOff className="size-3.5" />
            {t("hit.contentWarning")}
          </span>
        )}
      </span>
      {hit.imageUrl && (
        <img
          src={hit.imageUrl}
          alt=""
          className="size-16 shrink-0 rounded-xl bg-surface-3 object-cover"
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      )}
    </>
  );
}

function MediaFace({ hit, extra }: FaceProps) {
  const tall = hit.kind === K.SHORT;
  const duration = extraNumber(extra, "duration_seconds");
  const items = extraNumber(extra, "item_count");
  return (
    <>
      <span
        className={cn(
          "relative shrink-0 overflow-hidden rounded-xl bg-surface-3",
          tall ? "aspect-[9/16] w-20" : "aspect-video w-32 sm:w-40",
        )}
      >
        {hit.imageUrl ? (
          <img
            src={hit.imageUrl}
            alt=""
            className="size-full object-cover"
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        ) : (
          <span className="grid size-full place-items-center">
            <KindTile kind={hit.kind} className="size-9 rounded-xl" iconClassName="size-[18px]" />
          </span>
        )}
        {hit.kind === K.LIVE && <OnNow hit={hit} className="absolute top-1.5 left-1.5" />}
        {hit.kind === K.PLAYLIST && items !== undefined && (
          <span className="absolute inset-y-0 right-0 flex w-2/5 flex-col items-center justify-center gap-0.5 bg-black/70 text-xs font-black text-white">
            <ListVideo className="size-4" />
            {items}
          </span>
        )}
        {hit.kind !== K.PLAYLIST &&
          hit.kind !== K.LIVE &&
          duration !== undefined &&
          duration > 0 && (
            <span className="absolute right-1.5 bottom-1.5 rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] font-bold text-white tabular-nums">
              {formatDuration(duration)}
            </span>
          )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <Title hit={hit} className="line-clamp-2 leading-snug" />
        <Meta hit={hit} />
        <Snippet hit={hit} lines={tall ? 3 : 1} />
      </span>
    </>
  );
}

function PackFace({ hit, extra }: FaceProps) {
  const { t } = useTranslation("search");
  const price = extraNumber(extra, "price") ?? 0;
  const official = extraFlag(extra, "official");
  return (
    <>
      {hit.imageUrl ? (
        <img
          src={hit.imageUrl}
          alt=""
          className="size-14 shrink-0 rounded-xl bg-surface-2 object-contain p-1"
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      ) : (
        <KindTile kind={hit.kind} className="size-14 rounded-xl" />
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex min-w-0 items-center gap-1.5">
          <Title hit={hit} className="truncate" />
          {official && (
            <span className="shrink-0 rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-black text-on-brand">
              {t("hit.official")}
            </span>
          )}
        </span>
        <Meta hit={hit} />
        <Snippet hit={hit} lines={1} />
      </span>
      <span className="shrink-0 self-center">
        {price > 0 ? (
          <Coins amount={price} size="sm" />
        ) : (
          <span className="rounded-full bg-lime px-2.5 py-1 text-xs font-black text-[#17122b]">
            {t("hit.free")}
          </span>
        )}
      </span>
    </>
  );
}

function HashtagFace({ hit }: FaceProps) {
  return (
    <>
      <KindTile kind={hit.kind} />
      <span className="flex min-w-0 flex-1 flex-col justify-center">
        <Title hit={hit} className="truncate" />
        <Meta hit={hit} />
      </span>
    </>
  );
}

function PlaceFace({ hit, extra }: FaceProps) {
  const emoji = extraText(extra, "emoji");
  return (
    <>
      {hit.imageUrl ? (
        <img
          src={hit.imageUrl}
          alt=""
          className="size-11 shrink-0 rounded-[0.85rem] bg-surface-3 object-cover"
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      ) : emoji ? (
        <span
          aria-hidden
          className="grid size-11 shrink-0 place-items-center rounded-[0.85rem] bg-surface-2 text-2xl"
        >
          {emoji}
        </span>
      ) : (
        <KindTile kind={hit.kind} />
      )}
      <span className="flex min-w-0 flex-1 flex-col justify-center">
        <Title hit={hit} className="truncate" />
        <Snippet hit={hit} lines={1} />
      </span>
    </>
  );
}

/** A public answer in someone's question box: the question, then what they said. */
function AnswerFace({ hit }: FaceProps) {
  const answerer = hit.owner;
  return (
    <>
      {answerer ? (
        <Avatar user={answerer} size="sm" />
      ) : (
        <KindTile kind={hit.kind} className="size-8 rounded-[0.6rem]" iconClassName="size-4" />
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex min-w-0 items-start gap-1.5">
          <span
            aria-hidden
            className="mt-0.5 shrink-0 rounded-md bg-coral px-1.5 text-xs leading-5 font-black text-[#17122b]"
          >
            Q
          </span>
          <Title hit={hit} className="line-clamp-2 leading-snug" />
        </span>
        <Snippet hit={hit} lines={3} />
        <Meta hit={hit} strong />
      </span>
      {hit.imageUrl && (
        <img
          src={hit.imageUrl}
          alt=""
          className="size-16 shrink-0 rounded-xl bg-surface-3 object-cover"
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      )}
    </>
  );
}

/** A custom emoji: the picture, then the name as it is typed. */
function EmojiFace({ hit, extra }: FaceProps) {
  const name = extraText(extra, "name") || hit.title;
  // A sensitive emoji is named, not shown, until its own page is opened.
  const sensitive = extraFlag(extra, "sensitive");
  return (
    <>
      {hit.imageUrl && !sensitive ? (
        <img
          src={hit.imageUrl}
          alt=""
          className="size-11 shrink-0 rounded-[0.85rem] bg-surface-2 object-contain p-1"
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      ) : (
        <KindTile kind={hit.kind} />
      )}
      <span className="flex min-w-0 flex-1 flex-col justify-center">
        <span className="flex min-w-0 items-baseline gap-0.5 font-mono">
          <span aria-hidden className="text-ink-faint">
            :
          </span>
          <Segments segments={hit.titleSegments} fallback={name} className="truncate font-black" />
          <span aria-hidden className="text-ink-faint">
            :
          </span>
        </span>
        <Meta hit={hit} strong />
      </span>
    </>
  );
}

function CommunityFace({ hit }: FaceProps) {
  return (
    <>
      {hit.imageUrl ? (
        <img
          src={hit.imageUrl}
          alt=""
          className="size-11 shrink-0 rounded-[0.85rem] border-2 border-ink bg-surface-3 object-cover"
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      ) : (
        <KindTile kind={hit.kind} />
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        <Title hit={hit} className="truncate" />
        <Meta hit={hit} />
        <Snippet hit={hit} />
      </span>
    </>
  );
}

/** A thread of a public community. An anonymous one has no author to show, here or anywhere. */
function ThreadFace({ hit, extra }: FaceProps) {
  const community = extraText(extra, "community_name") || extraText(extra, "community_handle");
  return (
    <>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        {community && <span className="truncate text-xs font-bold text-brand">{community}</span>}
        <Title hit={hit} className="line-clamp-2 leading-snug" />
        <Snippet hit={hit} />
        <Meta hit={hit} />
      </span>
      {hit.imageUrl ? (
        <img
          src={hit.imageUrl}
          alt=""
          className="size-16 shrink-0 rounded-xl bg-surface-3 object-cover"
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      ) : (
        <KindTile kind={hit.kind} />
      )}
    </>
  );
}

/** That a room or a stream is on now, or that it is announced. */
function OnNow({ hit, className }: { hit: search.SearchHit; className?: string }) {
  const { t } = useTranslation("search");
  const on = isOnNow(hit);
  return (
    <span
      className={cn(
        "shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-black tracking-wide",
        on ? "bg-live text-[#17122b]" : "bg-surface-2 text-ink-soft",
        className,
      )}
    >
      {on ? "LIVE" : t("hit.upcoming")}
    </span>
  );
}

/** An audio room that is on now or announced. */
function SpaceFace({ hit }: FaceProps) {
  const host = hit.owner;
  return (
    <>
      {host ? <Avatar user={host} outlined /> : <KindTile kind={hit.kind} />}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex min-w-0 items-center gap-1.5">
          <OnNow hit={hit} />
          <Title hit={hit} className="truncate" />
        </span>
        <Meta hit={hit} />
        {hit.tags.length > 0 && (
          <span className="flex min-w-0 flex-wrap gap-1 text-xs text-ink-soft">
            {hit.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="truncate rounded-full bg-surface-2 px-2 py-0.5">
                #{tag}
              </span>
            ))}
          </span>
        )}
      </span>
    </>
  );
}

/** News, and any kind this client has no layout of its own for yet. */
function ArticleFace({ hit }: FaceProps) {
  return (
    <>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <Title hit={hit} className="line-clamp-2 leading-snug" />
        <Meta hit={hit} strong />
        <Snippet hit={hit} />
      </span>
      {hit.imageUrl ? (
        <img
          src={hit.imageUrl}
          alt=""
          className="size-16 shrink-0 rounded-xl bg-surface-3 object-cover"
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      ) : (
        <KindTile kind={hit.kind} />
      )}
    </>
  );
}

/** The outline of a result while a page of results loads. */
export function HitSkeleton() {
  return (
    <div className="flex gap-3 rounded-2xl border-2 border-line bg-surface p-3" aria-hidden>
      <div className="size-11 shrink-0 animate-pulse rounded-[0.85rem] bg-surface-3" />
      <div className="flex min-w-0 flex-1 flex-col gap-2 py-1">
        <div className="h-4 w-2/5 animate-pulse rounded-full bg-surface-3" />
        <div className="h-3 w-4/5 animate-pulse rounded-full bg-surface-3" />
      </div>
    </div>
  );
}
