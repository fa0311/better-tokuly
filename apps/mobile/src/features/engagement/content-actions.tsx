import { engagement } from "@tokuly/api";
import { compactCount, type Subject } from "@tokuly/core/engagement";
import { ENGAGEMENT_ANSWERS } from "@tokuly/core/engagement/answers";
import {
  Bookmark,
  Flag,
  Heart,
  type LucideIcon,
  MessageCircle,
  MessageCircleOff,
  MoreHorizontal,
  Share2,
} from "lucide-react-native";
import { createContext, type ReactNode, use, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import type { IdentityProps } from "#/components/identity";
import { CommentsSheet } from "#/features/comments";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { useBookmark } from "./bookmarks";
import { CollectionChooser } from "./collection-chooser";
import { useEngagement, useLike } from "./data";
import { ReportSheet } from "./report-sheet";
import { type ShareOptions, useShareSheet } from "./share-sheet";
import { useShowOnMap } from "./show-on-map";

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

/** How high one of a row is. */
const ACTION = "min-h-[44px]";

/** The room of a row while the content is read, as high as it will be. */
export const ActionsToCome = () => <View className={ACTION} />;

/** pink for a like, brand for a save, green for a repost. */
type Tone = "like" | "save" | "repost";

export interface ActionButtonProps {
  icon: LucideIcon;
  label: string;
  /**
   * Under (rail) or beside (row) the icon; a row leaves out 0 and keeps its room: the first like, or a
   * count that arrives late, moves no icon.
   */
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
          className={`h-12 w-12 items-center justify-center rounded-full ${onMedia ? "bg-black/55" : "bg-surface-2"}`}
        >
          {glyph}
        </View>
        {number !== null && (
          <Text
            testID={testID && `${testID}-count`}
            className={`text-xs font-black ${onMedia ? "rounded-full bg-black/55 px-1.5 text-white" : "text-ink"}`}
          >
            {number}
          </Text>
        )}
      </Pressable>
    );
  return (
    <Pressable
      {...a11y}
      className={`${ACTION} min-w-[44px] flex-row items-center gap-1 rounded-full ${count === undefined ? "w-[44px] justify-center" : "w-[68px] shrink ps-3"} ${disabled ? "opacity-50" : ""}`}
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
  subjectAuthor,
  count,
  disabled,
  testID,
}: {
  subject: Subject;
  onOpen?(): void;
  /** The content takes no comments now. */
  off?: boolean;
  /** Who made it: their comments are marked. */
  subjectAuthor?: IdentityProps["author"];
  /** The count the content carries, until engagement's arrives. */
  count?: number;
  /** In its place, for what cannot be commented on yet. */
  disabled?: boolean;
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
        disabled={disabled}
        onPress={() => (onOpen ? onOpen() : setOpen(true))}
        testID={testID}
      />
      {!onOpen && (
        <CommentsSheet
          subject={subject}
          visible={open}
          onClose={() => setOpen(false)}
          subjectAuthor={subjectAuthor}
        />
      )}
    </>
  );
}

/**
 * Sharing, one sheet everywhere (`useShareSheet`): the places the thing's
 * kind can go to, each recorded (engagement's count, or `record` for content
 * that counts its own).
 */
export function ShareAction({
  subject,
  title,
  record,
  count,
  showCount,
  disabled,
  testID,
}: {
  subject: Subject;
  count?: number;
  showCount?: boolean;
  /** In its place, for what cannot be shared yet. */
  disabled?: boolean;
  testID?: string;
} & ShareOptions) {
  const { t } = useTranslation("engagement");
  const { data } = useEngagement(subject, Boolean(showCount && count === undefined));
  const share = useShareSheet(subject, { title, record });
  return (
    <>
      <ActionButton
        icon={Share2}
        label={t("share.label")}
        count={showCount ? (count ?? data?.shareCount ?? 0) : undefined}
        disabled={disabled}
        onPress={share.open}
        testID={testID}
      />
      {share.sheet}
    </>
  );
}

/**
 * Saving for later, as the web's: engagement's bookmark (a tap saves and
 * offers a collection; on something saved it opens the collections, where it
 * can be taken out). With `entries` (a video's watch later and
 * playlists) a tap opens a menu with the bookmark first.
 */
export function SaveAction({
  subject,
  entries,
  showCount,
  testID,
}: {
  subject: Subject;
  entries?: SheetAction[];
  showCount?: boolean;
  testID?: string;
}) {
  const { t } = useTranslation("engagement");
  const [menu, setMenu] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const { data } = useEngagement(subject);
  const bookmark = useBookmark(subject);
  const saved = data?.bookmarked ?? false;
  const toggle = async () => {
    if (saved) return setChoosing(true);
    if (await bookmark.save())
      say(ENGAGEMENT_ANSWERS, "bookmarks.saved", {}, { step: () => setChoosing(true) });
  };
  return (
    <>
      <ActionButton
        icon={Bookmark}
        label={t(saved ? "bookmarks.savedLabel" : "bookmarks.save")}
        tone="save"
        pressed={saved}
        count={showCount ? (data?.bookmarkCount ?? 0) : undefined}
        disabled={!data}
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
              label: t(saved ? "bookmarks.choose" : "bookmarks.save"),
              onPress: () => void toggle(),
            },
            ...entries,
          ]}
          onClose={() => setMenu(false)}
        />
      )}
      <CollectionChooser subject={subject} visible={choosing} onClose={() => setChoosing(false)} />
    </>
  );
}

/** The more menu: the content's own entries first, a post on the map there, then report (not on the viewer's own). */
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
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const [reporting, setReporting] = useState(false);
  const onMap = useShowOnMap(subject);
  const all = [
    ...actions,
    ...onMap,
    ...(report
      ? [
          {
            key: "report",
            label: t("report.action"),
            icon: <Flag size={20} color={colors.ink} />,
            onPress: () => setReporting(true),
          },
        ]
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
