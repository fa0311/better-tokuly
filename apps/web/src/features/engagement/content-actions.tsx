import { useQueryClient } from "@tanstack/react-query";
import { type common, engagement } from "@tokuly/api";
import { compactCount, LIKE, type Subject } from "@tokuly/core/engagement";
import {
  Bookmark,
  Heart,
  Link2,
  type LucideIcon,
  MessageCircle,
  MessageCircleOff,
  MoreHorizontal,
  Send,
  Share2,
  Upload,
} from "lucide-react";
import {
  type ButtonHTMLAttributes,
  createContext,
  type ReactNode,
  type Ref,
  Suspense,
  use,
  useState,
} from "react";
import { toast } from "sonner";
import { onDemand } from "#/components/on-demand";
import { Menu, type MenuAction } from "#/components/ui/menu";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { recordShare, useBookmark, useEngagement, useReact, useUnreact } from "./api";
import { useBurst } from "./burst";
import { openCollectionChooser } from "./collection-chooser-host";
import { appLink, copyText, useShareToChat } from "./share-button";
import { type SubjectMenuOptions, useSubjectMenu } from "./subject-menu";

/**
 * The actions every piece of content shares — like, comment, share, save,
 * more, always in this order — with one look per layout:
 *
 *   <ContentActions>                                  // a row under a note, a clip, a video
 *     <LikeAction subject={subject} />
 *     <CommentAction subject={subject} />
 *     <ShareAction subject={subject} title={title} />
 *     <SaveAction subject={subject} />
 *     <MoreAction subject={subject} actions={own} />
 *   </ContentActions>
 *
 *   <ContentActions layout="rail" onMedia>…</ContentActions>   // a column over a short, a story, a stream
 *
 * Each action reads and writes engagement by itself; content whose like or
 * save lives in its own domain (a note's like, a video's rating, a short's
 * save) hands the state and the handler in instead, and looks the same.
 */

export type ActionLayout = "row" | "rail";

interface Look {
  layout: ActionLayout;
  /** White on a dark stage (a video, a photo) instead of the page's colours. */
  onMedia: boolean;
}

const LookContext = createContext<Look>({ layout: "row", onMedia: false });

export function ContentActions({
  layout = "row",
  onMedia = false,
  className,
  children,
}: {
  layout?: ActionLayout;
  onMedia?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <LookContext value={{ layout, onMedia }}>
      <div
        data-testid="content-actions"
        className={cn(
          layout === "row"
            ? "flex min-w-0 flex-wrap items-center gap-1"
            : "flex flex-col items-center gap-3",
          className,
        )}
      >
        {children}
      </div>
    </LookContext>
  );
}

/** What a pressed action turns into: pink for a like, brand for a save, green for a repost. */
type Tone = "like" | "save" | "repost";

const PRESSED: Record<Tone, string> = {
  like: "text-pink",
  save: "text-brand",
  repost: "text-success",
};

export interface ActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon;
  label: string;
  /** Shown next to (row) or under (rail) the icon; nothing when undefined or 0 in a row. */
  count?: number;
  pressed?: boolean;
  tone?: Tone;
  /** Extra layers inside the target (a burst). */
  extra?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * One action of `ContentActions`, in the look of its layout. Also the
 * trigger of a menu: it passes on what the menu hands it.
 */
export function ActionButton({
  icon: Icon,
  label,
  count,
  pressed,
  tone,
  extra,
  className,
  ...props
}: ActionButtonProps) {
  const { layout, onMedia } = use(LookContext);
  const { i18n } = useTranslation();
  const on = pressed && tone ? PRESSED[tone] : undefined;
  const glyph = (
    <Icon
      aria-hidden
      className={cn(
        layout === "rail" ? "size-6" : "size-5",
        "transition-transform duration-200 ease-bounce",
        on && "scale-110 fill-current",
      )}
    />
  );
  const shown = count !== undefined && (layout === "rail" || count > 0);
  const number = shown ? compactCount(count, i18n.language) : null;

  if (layout === "rail")
    return (
      <button
        type="button"
        aria-label={label}
        aria-pressed={tone ? Boolean(pressed) : undefined}
        className={cn(
          "group flex w-12 flex-col items-center gap-0.5 outline-none disabled:opacity-50",
          onMedia ? "text-white" : "text-ink",
          className,
        )}
        {...props}
      >
        <span
          className={cn(
            "relative grid size-11 place-items-center rounded-full transition-transform group-active:scale-90 group-focus-visible:ring-[3px]",
            onMedia
              ? "bg-black/35 backdrop-blur-sm group-focus-visible:ring-white"
              : "bg-surface-2 group-focus-visible:ring-brand",
            on,
          )}
        >
          {glyph}
          {extra}
        </span>
        {number !== null && (
          <span
            className={cn(
              "text-xs font-black tabular-nums",
              onMedia && "[text-shadow:0_1px_2px_rgb(0_0_0/0.7)]",
            )}
          >
            {number}
          </span>
        )}
      </button>
    );

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={tone ? Boolean(pressed) : undefined}
      className={cn(
        "relative inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-black transition-colors disabled:opacity-50",
        onMedia
          ? "text-white hover:bg-white/15 [text-shadow:0_1px_2px_rgb(0_0_0/0.7)]"
          : "text-ink-soft hover:bg-surface-2 hover:text-ink",
        on,
        className,
      )}
      {...props}
    >
      {glyph}
      {number !== null && <span className="tabular-nums">{number}</span>}
      {extra}
    </button>
  );
}

// ─────────────────────────────── Like ───────────────────────────────

/** A like kept by another domain (a note's, a video's rating): its state and the way to change it. */
export interface OwnLike {
  liked: boolean;
  count: number;
  disabled?: boolean;
  /** Sets the like; the burst is drawn here. */
  onChange(liked: boolean): void;
}

/**
 * The like: a heart, pink once given, with its count and a burst when it
 * lands. Engagement's like of `subject`, or `own` for content that keeps its
 * likes itself.
 */
export function LikeAction({
  subject,
  own,
  ...props
}: { subject: Subject; own?: OwnLike } & Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "onChange"
>) {
  const { data } = useEngagement(own ? undefined : subject);
  const react = useReact(subject);
  const unreact = useUnreact(subject);
  const liked = own
    ? own.liked
    : Boolean(data?.viewerReactions.some((r) => r.kind === engagement.ReactionKind.LIKE));
  const count = own ? own.count : (data?.likeCount ?? 0);
  const disabled = own ? own.disabled : !data?.interactionsEnabled;
  return (
    <LikeButtonView
      liked={liked}
      count={count}
      disabled={disabled}
      onChange={(next) => {
        if (own) own.onChange(next);
        // Only the like: on a subject that takes several reactions the emoji stay.
        else void (next ? react(LIKE) : unreact(LIKE));
      }}
      {...props}
    />
  );
}

function LikeButtonView({
  liked,
  count,
  disabled,
  onChange,
  ...props
}: OwnLike & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange">) {
  const { t } = useTranslation("engagement");
  const { fire, burst } = useBurst(["💜", "✨", "💖"]);
  return (
    <ActionButton
      icon={Heart}
      label={t("reactions.like")}
      tone="like"
      pressed={liked}
      count={count}
      disabled={disabled}
      extra={burst}
      onClick={() => {
        if (!liked) fire();
        onChange(!liked);
      }}
      {...props}
    />
  );
}

// ───────────────────────────── Comment ─────────────────────────────

// Comments use engagement; the sheet comes when first opened.
const CommentsSheet = onDemand(
  () => import("#/features/comments").then((module) => module.CommentsSheet),
  "toast",
);

/**
 * The comments: their count, and a tap opens `CommentsSheet` over what is
 * on screen — or does `onOpen` where the page shows the thread inline (it
 * scrolls there).
 */
export function CommentAction({
  subject,
  onOpen,
  off,
  subjectAuthor,
  defaultChannelId,
  ...props
}: {
  subject: Subject;
  onOpen?(): void;
  /** The content takes no comments now: the icon says so; the sheet still lists what is there. */
  off?: boolean;
  /** For the sheet: the content's own author (the creator badge) and the channel to comment as. */
  subjectAuthor?: common.Author;
  defaultChannelId?: string;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  const { t } = useTranslation("engagement");
  const { data } = useEngagement(subject);
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  return (
    <>
      <ActionButton
        icon={off ? MessageCircleOff : MessageCircle}
        label={t("actions.comments")}
        count={data?.commentCount ?? 0}
        onClick={() => {
          if (onOpen) return onOpen();
          setUsed(true);
          setOpen(true);
        }}
        {...props}
      />
      {used && (
        <Suspense fallback={null}>
          <CommentsSheet
            open={open}
            onOpenChange={setOpen}
            subject={subject}
            subjectAuthor={subjectAuthor}
            defaultChannelId={defaultChannelId}
          />
        </Suspense>
      )}
    </>
  );
}

// ────────────────────────────── Share ──────────────────────────────

export type ShareWay = "chat" | "copy" | "system";

const SHARE_TARGET: Record<ShareWay, engagement.ShareTarget> = {
  chat: engagement.ShareTarget.CHAT,
  copy: engagement.ShareTarget.LINK_COPY,
  system: engagement.ShareTarget.EXTERNAL,
};

/**
 * Sharing, one sheet everywhere: send in chat, copy the link, the device's
 * share sheet where there is one. Every way is recorded (the count) through
 * engagement, or through `record` for content that counts its shares itself
 * (it answers with the link to pass on).
 */
export function ShareAction({
  subject,
  title,
  path,
  record,
  count,
  showCount,
  ...props
}: {
  subject: Subject;
  /** What is shared, for the chat sheet and the share sheet. */
  title?: string;
  /** This app's page of the subject, when the server's link points elsewhere (`SubjectMenuOptions.path`). */
  path?: string;
  record?(way: ShareWay): Promise<string>;
  /** The share count when the content keeps it; otherwise engagement's. */
  count?: number;
  showCount?: boolean;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  const { t } = useTranslation("engagement");
  const queryClient = useQueryClient();
  const { data } = useEngagement(showCount && count === undefined ? subject : undefined);
  const toChat = useShareToChat(subject, title, path);
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
  const link = async (way: ShareWay) => {
    const url = record
      ? await record(way)
      : await recordShare(queryClient, subject, SHARE_TARGET[way]);
    return path ? appLink(path) : url;
  };
  const copy = async () => {
    try {
      if (await copyText(await link("copy"))) toast.success(t("share.copied"));
      else toast.error(t("share.copyFailed"));
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "engagement" }));
    }
  };
  const shareOut = async () => {
    try {
      await navigator.share({ url: await link("system"), title });
    } catch (error) {
      // Closing the share sheet is not an error worth a toast.
      if (!(error instanceof DOMException && error.name === "AbortError"))
        toast.error(errorMessage(error, { namespace: "engagement" }));
    }
  };
  const actions: MenuAction[] = [
    {
      label: t("share.chat"),
      icon: <Send />,
      onSelect: () => {
        // The chat sheet sends the link itself; with a `record` of its own the share is counted there.
        if (record) void record("chat").catch(() => {});
        toChat.open();
      },
    },
    { label: t("share.copy"), icon: <Link2 />, onSelect: () => void copy() },
    ...(canShare
      ? [{ label: t("share.other"), icon: <Upload />, onSelect: () => void shareOut() }]
      : []),
  ];
  return (
    <>
      <Menu
        trigger={
          <ActionButton
            icon={Share2}
            label={t("share.label")}
            count={showCount ? (count ?? data?.shareCount ?? 0) : undefined}
            {...props}
          />
        }
        actions={actions}
      />
      {toChat.sheet}
    </>
  );
}

// ─────────────────────────────── Save ───────────────────────────────

/** A save kept by another domain (a short's saved list): its state and the way to change it. */
export interface OwnSave {
  saved: boolean;
  count?: number;
  onChange(saved: boolean): void;
}

/**
 * Saving for later. Engagement's bookmark of `subject`: the first tap saves
 * (the toast offers a collection), a tap on something saved opens the
 * collection chooser, where saving is undone. `own` for content that keeps
 * its saves itself. `entries` add places to save to (a video's watch later
 * and playlists): the tap then opens a menu with the bookmark first.
 */
export function SaveAction({
  subject,
  own,
  entries,
  showCount,
  ...props
}: {
  subject: Subject;
  own?: OwnSave;
  entries?: MenuAction[];
  showCount?: boolean;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  const { t } = useTranslation("engagement");
  const { data } = useEngagement(own ? undefined : subject);
  const bookmark = useBookmark(subject);
  const { fire, burst } = useBurst(["🔖", "✨"]);
  const saved = own ? own.saved : (data?.bookmarked ?? false);
  const count = own ? own.count : data?.bookmarkCount;

  const toggle = async () => {
    if (own) {
      if (!saved) fire();
      own.onChange(!saved);
      return;
    }
    if (saved) {
      openCollectionChooser(subject);
      return;
    }
    fire();
    if (await bookmark.save())
      toast.success(t("bookmarks.saved"), {
        action: { label: t("bookmarks.choose"), onClick: () => openCollectionChooser(subject) },
      });
  };

  const button = (
    <ActionButton
      icon={Bookmark}
      label={saved ? t("bookmarks.savedLabel") : t("bookmarks.save")}
      tone="save"
      pressed={saved}
      count={showCount ? (count ?? 0) : undefined}
      disabled={!own && !data}
      extra={burst}
      onClick={entries ? undefined : () => void toggle()}
      {...props}
    />
  );
  if (!entries) return button;
  return (
    <Menu
      trigger={button}
      actions={[
        {
          label: saved ? t("bookmarks.choose") : t("bookmarks.save"),
          icon: <Bookmark />,
          onSelect: () => void toggle(),
        },
        ...entries,
      ]}
    />
  );
}

// ─────────────────────────────── More ───────────────────────────────

/**
 * The more menu: the content's own entries first (edit, not interested,
 * remix…), then report (not on the viewer's own content). Share has its own
 * action, so the menu leaves it out unless `share` asks for it.
 */
export function MoreAction({
  subject,
  actions = [],
  share = false,
  ...options
}: SubjectMenuOptions & {
  subject: Subject;
  actions?: MenuAction[];
}) {
  const { t } = useTranslation("engagement");
  const more = useSubjectMenu(subject, { share, ...options });
  const all = [...actions, ...more.actions];
  if (all.length === 0) return null;
  return (
    <>
      <Menu
        trigger={<ActionButton icon={MoreHorizontal} label={t("actions.more")} />}
        actions={all}
      />
      {more.dialogs}
    </>
  );
}
