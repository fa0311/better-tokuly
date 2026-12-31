import { Link } from "@tanstack/react-router";
import { type common, community, media } from "@tokuly/api";
import {
  categoryOf,
  durationParts,
  imageUrl,
  pseudonymName,
  safeColor,
  splitMentions,
  VISIBILITY_KEYS,
} from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import { authorMarks } from "@tokuly/core/community/posts";
import { formatNearDate, formatNumber } from "@tokuly/core/format";
import { EyeOff, Globe, Lock, Users, VenetianMask } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { OwnPicture } from "#/components/being-checked";
import { UserFace, UserLink, UserName } from "#/components/identity";
import { usePictureUploads } from "#/components/picture-upload";
import { Chip } from "#/components/ui/card";
import { Row } from "#/components/ui/row";
import { EmojiText } from "#/features/emoji";
import { TextLinkCard } from "#/features/engagement";
import { pictureItems, useMediaViewer } from "#/features/media";
import { PostedMiniAppCard } from "#/features/miniapps/posted-card";
import { TextMiniAppCard } from "#/features/miniapps/text-card";
import { useAccountTimeZone } from "#/lib/account-time";
import { cn } from "#/lib/cn";
import { compactAge } from "#/lib/format";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { NS } from "./api";

const V = community.CommunityVisibility;

// ───────────── Words for enums ─────────────

// ───────────── Time ─────────────

/** "12月1日(火) 19:00" on the account's clock, with its year in another one. */
export function useWhen(): (ms: number) => string {
  const zone = useAccountTimeZone();
  const { i18n } = useTranslation();
  return (ms) => formatNearDate(i18n.language, ms, "dayWeekdayTime", { zone });
}

/** A duration in words: "30秒", "10分", "7日", "ずっと" (0). */
export function useDurationLabel(): (seconds: number) => string {
  const { t } = useTranslation(NS);
  return (seconds) => {
    const { key, count } = durationParts(seconds);
    return t(`duration.${key}`, { count });
  };
}

/** A compact age that keeps itself current ("3分前"). */
export function Age({ ms }: { ms: number }) {
  const { i18n } = useTranslation();
  const [, tick] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => tick((n) => n + 1), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return <time dateTime={new Date(ms).toISOString()}>{compactAge(i18n, ms)}</time>;
}

// ───────────── Communities ─────────────

const ICON_SIZES = {
  sm: { box: "size-9 rounded-xl text-sm", pixels: 36 },
  md: { box: "size-12 rounded-2xl text-lg", pixels: 48 },
  lg: { box: "size-20 rounded-[1.4rem] text-3xl", pixels: 80 },
  /** A profile's face (`ProfileLayout`), as large as a person's. */
  xl: { box: "size-28 rounded-[2rem] text-5xl", pixels: 112 },
} as const;

/** A community's icon: its picture, or the emoji of its category. */
export function CommunityIcon({
  community: c,
  size = "md",
  className,
}: {
  community: Pick<community.Community, "icon" | "category" | "name">;
  size?: keyof typeof ICON_SIZES;
  className?: string;
}) {
  const { box, pixels } = ICON_SIZES[size];
  const url = imageUrl(c.icon, pixels);
  return (
    <span
      className={cn(
        "sticker-sm grid shrink-0 place-items-center overflow-hidden bg-surface-2",
        box,
        className,
      )}
      style={c.icon?.dominantColor ? { background: c.icon.dominantColor } : undefined}
    >
      {url ? (
        <img src={url} alt="" className="size-full object-cover" loading="lazy" draggable={false} />
      ) : (
        <span aria-hidden>{categoryOf(c.category).emoji}</span>
      )}
    </span>
  );
}

const VISIBILITY_ICONS = {
  [V.UNSPECIFIED]: Globe,
  [V.PUBLIC]: Globe,
  [V.RESTRICTED]: Lock,
  [V.HIDDEN]: EyeOff,
};

/** Who may join: "だれでもOK", "承認制", "招待のみ". */
export function VisibilityChip({ visibility }: { visibility: community.CommunityVisibility }) {
  const { t } = useTranslation(NS);
  const Icon = VISIBILITY_ICONS[visibility];
  return (
    <Chip>
      <Icon className="size-3" />
      {t(`visibility.${VISIBILITY_KEYS[visibility]}`)}
    </Chip>
  );
}

export function MemberCount({ count }: { count: number }) {
  const { t, i18n } = useTranslation(NS);
  return (
    <span className="inline-flex items-center gap-1 text-xs font-bold text-ink-soft">
      <Users className="size-3.5" />
      {t("memberCount", { count, formatted: formatNumber(i18n.language, count) })}
    </span>
  );
}

/** A community in a grid of the directory: banner, icon, what it is, how many are in. */
export function CommunityCard({
  community: c,
  footer,
}: {
  community: community.Community;
  /** A line under the description (the friends who are in it). */
  footer?: ReactNode;
}) {
  const { t } = useTranslation(NS);
  const banner = imageUrl(c.banner, 320);
  const category = categoryOf(c.category);
  return (
    <Link
      to="/g/$handle"
      params={{ handle: c.handle }}
      className="sticker pressable flex flex-col overflow-hidden rounded-card bg-surface text-left"
    >
      <div
        className="h-16 bg-brand-soft"
        style={
          banner
            ? {
                backgroundImage: `url("${banner}")`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : undefined
        }
      />
      <div className="flex flex-1 flex-col gap-1.5 px-4 pb-4">
        <div className="-mt-6 flex items-end gap-2">
          <CommunityIcon community={c} />
          {c.viewer?.status === community.MembershipStatus.MEMBER && (
            <Chip className="mb-0.5 bg-lime text-[#17122b]">{t("joined")}</Chip>
          )}
        </div>
        <p className="line-clamp-1 font-black leading-snug">
          <EmojiText text={c.name} />
        </p>
        {c.description && (
          <p className="line-clamp-2 text-sm leading-snug text-ink-soft">
            <EmojiText text={c.description} />
          </p>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-1">
          <Chip>
            <span aria-hidden>{category.emoji}</span>
            {t(`category.${category.key}`)}
          </Chip>
          {c.visibility !== V.PUBLIC && <VisibilityChip visibility={c.visibility} />}
          <MemberCount count={c.memberCount} />
        </div>
        {footer}
      </div>
    </Link>
  );
}

/** A community as a row of a list (my communities, a profile). */
export function CommunityRow({
  community: c,
  trailing,
}: {
  community: community.Community;
  trailing?: ReactNode;
}) {
  const { t, i18n } = useTranslation(NS);
  const category = categoryOf(c.category);
  return (
    <Row
      link={{ to: "/g/$handle", params: { handle: c.handle } }}
      leading={
        <span className="relative">
          <CommunityIcon community={c} />
          {c.viewer?.hasUnread && (
            <span
              role="img"
              aria-label={t("unread")}
              className="absolute -top-1 -right-1 size-3.5 rounded-full border-2 border-surface bg-pink"
            />
          )}
        </span>
      }
      title={<EmojiText text={c.name} />}
      note={`${category.emoji} ${t(`category.${category.key}`)} · ${t("memberCount", { count: c.memberCount, formatted: formatNumber(i18n.language, c.memberCount) })}`}
      trailing={trailing}
    />
  );
}

// ───────────── Posts ─────────────

/**
 * Who wrote a post, as the server names them: a member, or — in an anonymous channel — the
 * pseudonym of that thread. A pseudonym is never tied to an account here; "you" is shown only
 * where the server says the post is the viewer's own.
 */
export interface PostBy {
  author?: common.UserSummary;
  pseudonym?: community.Pseudonym;
  /** `viewer.mine` of the post. */
  mine?: boolean;
}

export function PostFace({ author, pseudonym, size = "sm" }: PostBy & { size?: "sm" | "md" }) {
  if (!pseudonym) return <UserFace user={author} besideName size={size} />;
  const color = safeColor(pseudonym.color);
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-[0.85rem] border-2 border-ink bg-surface-3",
        size === "sm" ? "size-8 text-base" : "size-11 text-2xl",
      )}
      style={color ? { background: color } : undefined}
    >
      {pseudonym.emoji || "🫥"}
    </span>
  );
}

/** That what stands before it is anonymous: a board, or who wrote a post on one. */
export function AnonymousMark({ className }: { className?: string }) {
  const { t } = useTranslation(NS);
  const label = t("anonymous.chip");
  return (
    <span role="img" aria-label={label} title={label} className={cn("shrink-0", className)}>
      <VenetianMask className="size-4" />
    </span>
  );
}

export function PostName({ author, pseudonym, mine }: PostBy) {
  const { t, i18n } = useTranslation(NS);
  if (!pseudonym) return <UserName user={author} className="font-black" />;
  const name = pseudonymName(pseudonym, i18n.language);
  return (
    <>
      <span title={name} className="min-w-0 truncate font-bold">
        {name}
      </span>
      {authorMarks({ pseudonym, mine }).map((mark) =>
        mark === "mine" ? (
          <Chip key={mark} className="shrink-0 bg-brand-soft text-brand-strong">
            {t("post.mine")}
          </Chip>
        ) : (
          <AnonymousMark key={mark} className="text-ink-soft" />
        ),
      )}
    </>
  );
}

/** The head of a thread, on its page and on a board. */
export function PostAuthor({
  createdAtMs,
  edited,
  badges,
  size = "md",
  ...by
}: PostBy & {
  createdAtMs: number;
  edited?: boolean;
  /** Chips after the name (thread author, role). */
  badges?: ReactNode;
  size?: "sm" | "md";
}) {
  const { t } = useTranslation(NS);
  return (
    // Own layout, not UserRow or UserByline: an anonymous post has a pseudonym's face and name.
    <div className="flex min-w-0 items-center gap-3">
      <PostFace {...by} size={size} />
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-x-1.5 text-sm">
          <PostName {...by} />
          {badges}
        </div>
        <span className="flex flex-wrap items-center gap-x-1.5 text-xs text-ink-faint">
          <Age ms={createdAtMs} />
          {edited && <span>· {t("post.edited")}</span>}
        </span>
      </div>
    </div>
  );
}

/** A post's text: line breaks kept, custom emoji drawn, members' `@handle`s linked. */
export function PostBody({
  body,
  mentions,
  preview,
  card,
  threadId,
  className,
}: {
  body: string;
  mentions: community.Mention[];
  /** The card of its first link to another site. */
  preview: media.LinkPreview | undefined;
  /** The mini app's card it is instead of words. */
  card: common.MiniAppCard | undefined;
  /** The thread it is read in: a mini app opened from it can share a card there. The moderators' queue is none. */
  threadId?: string;
  className?: string;
}) {
  const place = threadId ? ({ kind: "thread", id: threadId } as const) : undefined;
  if (card) return <PostedMiniAppCard card={card} place={place} className={className} />;
  if (!body) return null;
  return (
    <>
      <p className={cn("whitespace-pre-wrap break-words leading-relaxed", className)}>
        {splitMentions(body, mentions).map((part, index) =>
          part.handle ? (
            <UserLink key={index} user={{ handle: part.handle }} className="font-bold text-brand">
              {part.text}
            </UserLink>
          ) : (
            <EmojiText key={index} text={part.text} />
          ),
        )}
      </p>
      <TextMiniAppCard
        text={body}
        place={place}
        className="mt-2"
        otherwise={<TextLinkCard text={body} preview={preview} className="mt-2" />}
      />
    </>
  );
}

/** The pictures of a post; a tap shows them full screen. */
export function PostImages({ images, mine }: { images: common.Image[]; mine: boolean }) {
  const { t } = useTranslation(NS);
  const viewer = useMediaViewer(pictureItems(images, { mine }));
  if (images.length === 0) return null;
  return (
    <>
      <div className={cn("grid gap-1.5", images.length > 1 ? "grid-cols-2" : "grid-cols-1")}>
        {images.map((image, index) => (
          <button
            key={image.assetId || index}
            type="button"
            onClick={() => viewer.open(index)}
            aria-label={t("post.openImage", { index: index + 1 })}
            className={cn(
              "relative overflow-hidden rounded-2xl border-2 border-line bg-surface-2",
              // A withheld picture leaves the box nothing to be as high as.
              images.length === 1 && "min-h-32",
            )}
            style={image.dominantColor ? { background: image.dominantColor } : undefined}
          >
            <OwnPicture
              image={image}
              mine={mine}
              src={imageUrl(image, 320)}
              alt=""
              loading="lazy"
              className={cn(
                "w-full object-cover",
                images.length > 1 ? "aspect-square" : "max-h-96",
              )}
            />
          </button>
        ))}
      </div>
      {viewer.node}
    </>
  );
}

export function TagList({
  tags,
  onPick,
  className,
}: {
  tags: string[];
  onPick?(tag: string): void;
  className?: string;
}) {
  if (tags.length === 0) return null;
  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {tags.map((tag) =>
        onPick ? (
          <button
            key={tag}
            type="button"
            onClick={() => onPick(tag)}
            className="inline-flex h-6 items-center rounded-full bg-surface-2 px-2.5 text-xs font-bold text-ink-soft hover:bg-surface-3"
          >
            #{tag}
          </button>
        ) : (
          <Chip key={tag}>#{tag}</Chip>
        ),
      )}
    </div>
  );
}

// ───────────── Uploads ─────────────

/**
 * The pictures being attached to a post. Every picture is uploaded afresh
 * for the post it goes into and never offered again afterwards — an upload
 * that also appears somewhere else under a name would tie an anonymous post
 * to its author.
 */
export function useImageAttachments(max: number) {
  const { pictures, busy, assetIds, add, remove, reset } = usePictureUploads({
    purpose: media.AssetPurpose.NOTE_IMAGE,
    namespace: NS,
  });
  const room = Math.max(0, max - pictures.length);
  return {
    images: pictures,
    add(files: FileList | File[]) {
      const chosen = [...files].filter((file) => file.type.startsWith("image/"));
      if (chosen.length > room) say(COMMUNITY_ANSWERS, "compose.tooManyImages", { count: max });
      add(chosen.slice(0, room));
    },
    remove,
    reset,
    uploading: busy,
    assetIds,
    full: room === 0,
    room,
  };
}
