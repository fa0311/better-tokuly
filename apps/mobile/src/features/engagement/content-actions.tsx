import { useQueryClient } from "@tanstack/react-query";
import { engagement } from "@tokuly/api";
import { compactCount, engagementKeys, type Subject } from "@tokuly/core/engagement";
import {
  Bookmark,
  Heart,
  type LucideIcon,
  MessageCircle,
  MessageCircleOff,
  MoreHorizontal,
  Share2,
} from "lucide-react-native";
import { createContext, type ReactNode, use, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Share, Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { toast } from "#/components/toast";
import { CommentsSheet } from "#/features/comments";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { useBookmark } from "./bookmarks";
import { CollectionChooser } from "./collection-chooser";
import { useEngagement, useLike } from "./data";
import { ReportSheet } from "./report-sheet";

/**
 * The actions every piece of content shares — like, comment, share, save,
 * more, in this order — under the same names as the web's
 * `apps/web/src/features/engagement/content-actions.tsx`:
 *
 *   <ContentActions>                                   // a row under a note or a video
 *     <LikeAction subject={subject} />
 *     <CommentAction subject={subject} />
 *     <ShareAction subject={subject} title={title} />
 *     <SaveAction subject={subject} />
 *     <MoreAction subject={subject} actions={own} />
 *   </ContentActions>
 *
 *   <ContentActions layout="rail" onMedia>…</ContentActions>   // over a short or a stream
 *
 * Content whose like or save lives in its own domain hands its state in
 * (`own`) and looks the same.
 */

export type ActionLayout = "row" | "rail";

const Look = createContext<{ layout: ActionLayout; onMedia: boolean }>({
  layout: "row",
  onMedia: false,
});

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
    <Look value={{ layout, onMedia }}>
      <View
        testID="content-actions"
        pointerEvents="box-none"
        className={`${layout === "row" ? "flex-row flex-wrap items-center gap-1" : "items-center gap-4"} ${className ?? ""}`}
      >
        {children}
      </View>
    </Look>
  );
}

/** pink for a like, brand for a save, green for a repost. */
type Tone = "like" | "save" | "repost";

export interface ActionButtonProps {
  icon: LucideIcon;
  label: string;
  /** Under (rail) or beside (row) the icon; a row leaves out 0. */
  count?: number;
  pressed?: boolean;
  tone?: Tone;
  disabled?: boolean;
  onPress(): void;
  testID?: string;
}

/** One action of `ContentActions`, in the look of its layout. */
export function ActionButton({
  icon: Icon,
  label,
  count,
  pressed,
  tone,
  disabled,
  onPress,
  testID,
}: ActionButtonProps) {
  const { layout, onMedia } = use(Look);
  const { colors } = useTheme();
  const { i18n } = useTranslation();
  const toneColor = tone === "like" ? colors.pink : tone === "save" ? colors.brand : colors.success;
  const on = Boolean(pressed && tone);
  const base = onMedia ? "#ffffff" : layout === "rail" ? colors.ink : colors["ink-soft"];
  const color = on ? toneColor : base;
  const shown = count !== undefined && (layout === "rail" || count > 0);
  const number = shown ? compactCount(count, i18n.language) : null;
  const glyph = (
    <Icon
      color={color}
      fill={on && tone !== "repost" ? toneColor : "transparent"}
      size={layout === "rail" ? 28 : 20}
    />
  );
  const a11y = {
    testID,
    accessibilityRole: "button" as const,
    accessibilityLabel: label,
    accessibilityState: { selected: tone ? on : undefined, disabled: Boolean(disabled) },
    disabled,
    onPress,
  };
  if (layout === "rail")
    return (
      <Pressable {...a11y} className={`items-center gap-1 ${disabled ? "opacity-50" : ""}`}>
        <View
          className={`h-12 w-12 items-center justify-center rounded-full ${onMedia ? "bg-black/35" : "bg-surface-2"}`}
        >
          {glyph}
        </View>
        {number !== null && (
          <Text
            testID={testID && `${testID}-count`}
            className={`text-xs font-black ${onMedia ? "text-white" : "text-ink"}`}
            style={onMedia ? { textShadowColor: "rgba(0,0,0,0.7)", textShadowRadius: 2 } : null}
          >
            {number}
          </Text>
        )}
      </Pressable>
    );
  return (
    <Pressable
      {...a11y}
      className={`min-h-[44px] min-w-[44px] flex-row items-center justify-center gap-1 rounded-full px-2 ${disabled ? "opacity-50" : ""}`}
    >
      {glyph}
      {number !== null && (
        <Text
          testID={testID && `${testID}-count`}
          className="text-sm font-black"
          style={{ color: on ? toneColor : onMedia ? "#ffffff" : colors["ink-soft"] }}
        >
          {number}
        </Text>
      )}
    </Pressable>
  );
}

/** A like kept by another domain (a note's, a video's rating). */
export interface OwnLike {
  liked: boolean;
  count: number;
  disabled?: boolean;
  onChange(liked: boolean): void;
}

/** The like: a heart, pink once given, with its count. Engagement's, or `own`. */
export function LikeAction({
  subject,
  own,
  testID,
}: {
  subject: Subject;
  own?: OwnLike;
  testID?: string;
}) {
  const { t } = useTranslation("engagement");
  const { data } = useEngagement(subject, !own);
  const like = useLike(subject);
  const liked = own
    ? own.liked
    : data?.viewerReaction?.kind === engagement.ReactionKind.LIKE ||
      Boolean(data?.viewerReactions.some((r) => r.kind === engagement.ReactionKind.LIKE));
  return (
    <ActionButton
      icon={Heart}
      label={t("reactions.like")}
      tone="like"
      pressed={liked}
      count={own ? own.count : (data?.likeCount ?? 0)}
      disabled={own ? own.disabled : data ? !data.interactionsEnabled : false}
      onPress={() => (own ? own.onChange(!liked) : void like(!liked))}
      testID={testID}
    />
  );
}

/**
 * The comments: their count, and a tap opens `CommentsSheet`, or does
 * `onOpen` where the screen shows the thread itself.
 */
export function CommentAction({
  subject,
  onOpen,
  off,
  renderText,
  count,
  testID,
}: {
  subject: Subject;
  onOpen?(): void;
  /** The content takes no comments now. */
  off?: boolean;
  renderText?(text: string): ReactNode;
  /** The count the content carries, until engagement's arrives. */
  count?: number;
  testID?: string;
}) {
  const { t } = useTranslation("engagement");
  const { data } = useEngagement(subject);
  const [open, setOpen] = useState(false);
  return (
    <>
      <ActionButton
        icon={off ? MessageCircleOff : MessageCircle}
        label={t("actions.comments")}
        count={data?.commentCount ?? count ?? 0}
        onPress={() => (onOpen ? onOpen() : setOpen(true))}
        testID={testID}
      />
      {!onOpen && (
        <CommentsSheet
          subject={subject}
          visible={open}
          onClose={() => setOpen(false)}
          renderText={renderText}
        />
      )}
    </>
  );
}

/**
 * Shares a subject: the share is recorded (engagement's count, or `record`
 * for content that counts its own) and the system's share sheet opens with
 * the link, for the account that asked.
 */
export function useShare(
  subject: Subject,
  { title, record }: { title?: string; record?(): Promise<string> } = {},
): () => Promise<void> {
  const queryClient = useQueryClient();
  return async () => {
    try {
      const url = await asAccount(async (account) => {
        if (record) return record();
        const answer = await account.api
          .service(engagement.EngagementService)
          .recordShare({ subject, target: engagement.ShareTarget.EXTERNAL });
        void queryClient.invalidateQueries({ queryKey: engagementKeys.subject(subject) });
        return answer.url;
      });
      if (url) await Share.share({ url, message: title ? `${title}\n${url}` : url });
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "engagement" }));
    }
  };
}

/**
 * Sharing: the share is recorded (engagement's count, or `record` for content
 * that counts its own) and the system's share sheet opens with the link.
 */
export function ShareAction({
  subject,
  title,
  record,
  count,
  showCount,
  testID,
}: {
  subject: Subject;
  title?: string;
  /** Records the share and answers with the link to pass on. */
  record?(): Promise<string>;
  count?: number;
  showCount?: boolean;
  testID?: string;
}) {
  const { t } = useTranslation("engagement");
  const { data } = useEngagement(subject, Boolean(showCount && count === undefined));
  const share = useShare(subject, { title, record });
  return (
    <ActionButton
      icon={Share2}
      label={t("share.label")}
      count={showCount ? (count ?? data?.shareCount ?? 0) : undefined}
      onPress={() => void share()}
      testID={testID}
    />
  );
}

/** A save kept by another domain (a short's saved list). */
export interface OwnSave {
  saved: boolean;
  count?: number;
  onChange(saved: boolean): void;
}

/**
 * Saving for later, as the web's: engagement's bookmark (a tap saves and
 * offers a collection; on something saved it opens the collections, where it
 * can be taken out), or `own`. With `entries` (a video's watch later and
 * playlists) a tap opens a menu with the bookmark first.
 */
export function SaveAction({
  subject,
  own,
  entries,
  showCount,
  testID,
}: {
  subject: Subject;
  own?: OwnSave;
  entries?: SheetAction[];
  showCount?: boolean;
  testID?: string;
}) {
  const { t } = useTranslation("engagement");
  const [menu, setMenu] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const { data } = useEngagement(subject, !own);
  const bookmark = useBookmark(subject);
  const saved = own ? own.saved : (data?.bookmarked ?? false);
  const toggle = async () => {
    if (own) return own.onChange(!saved);
    if (saved) return setChoosing(true);
    if (await bookmark.save())
      toast.success(t("bookmarks.saved"), {
        action: { label: t("bookmarks.choose"), onClick: () => setChoosing(true) },
      });
  };
  const label = own
    ? t(saved ? "bookmarks.remove" : "bookmarks.save")
    : t(saved ? "bookmarks.savedLabel" : "bookmarks.save");
  return (
    <>
      <ActionButton
        icon={Bookmark}
        label={label}
        tone="save"
        pressed={saved}
        count={showCount ? (own ? own.count : data?.bookmarkCount) : undefined}
        disabled={!own && !data}
        onPress={() => (entries ? setMenu(true) : void toggle())}
        testID={testID}
      />
      {entries && (
        <ActionSheet
          visible={menu}
          title={t("bookmarks.save")}
          actions={[
            {
              key: "bookmark",
              label: own ? label : t(saved ? "bookmarks.choose" : "bookmarks.save"),
              onPress: () => void toggle(),
            },
            ...entries,
          ]}
          onClose={() => setMenu(false)}
        />
      )}
      {!own && (
        <CollectionChooser
          subject={subject}
          visible={choosing}
          onClose={() => setChoosing(false)}
        />
      )}
    </>
  );
}

/** The more menu: the content's own entries first, then report (not on the viewer's own). */
export function MoreAction({
  subject,
  actions = [],
  label,
  report = true,
  testID,
}: {
  subject: Subject;
  actions?: SheetAction[];
  /** What the menu is about, for its title. */
  label?: string;
  report?: boolean;
  testID?: string;
}) {
  const { t } = useTranslation("engagement");
  const [open, setOpen] = useState(false);
  const [reporting, setReporting] = useState(false);
  const all = [
    ...actions,
    ...(report
      ? [{ key: "report", label: t("report.action"), onPress: () => setReporting(true) }]
      : []),
  ];
  if (all.length === 0) return null;
  return (
    <>
      <ActionButton
        icon={MoreHorizontal}
        label={t("actions.more")}
        onPress={() => setOpen(true)}
        testID={testID}
      />
      <ActionSheet visible={open} title={label} actions={all} onClose={() => setOpen(false)} />
      <ReportSheet subject={reporting ? subject : null} onClose={() => setReporting(false)} />
    </>
  );
}
