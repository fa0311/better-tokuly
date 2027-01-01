import { type common, community } from "@tokuly/api";
import {
  categoryOf,
  durationParts,
  isMember,
  pseudonymName,
  ROLE_KEYS,
  safeColor,
  VISIBILITY_KEYS,
} from "@tokuly/core/community";
import {
  authorMarks,
  type ThreadFlag,
  threadCard,
  threadFlags,
} from "@tokuly/core/community/posts";
import { compactCount } from "@tokuly/core/engagement";
import { compactAge, formatNearDate, formatNumber } from "@tokuly/core/format";
import { Image } from "expo-image";
import { router } from "expo-router";
import {
  BarChart3,
  EyeOff,
  Globe,
  Heart,
  Lock,
  type LucideIcon,
  Megaphone,
  MessageCircle,
  Pin,
  ShieldQuestion,
  VenetianMask,
} from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { OwnPicture } from "#/components/being-checked";
import { Chip, type ChipTone } from "#/components/card";
import { CornerDot } from "#/components/corner-count";
import { RoleChip, UserFace, UserName } from "#/components/identity";
import { Notice } from "#/components/notice";
import { NotRead, type notRead, Row } from "#/components/page";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { useAccountTimeZone } from "#/features/history/data";
import { pictureUrl } from "#/lib/picture";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { NS } from "./data";

const V = community.CommunityVisibility;

const ICON_PIXELS = { sm: 40, md: 52, lg: 76, xl: 96 } as const;

/** A community's picture, or the emoji of its category on a tile. */
export function CommunityIcon({
  community: c,
  size = "md",
  mine = false,
}: {
  community: Pick<community.Community, "icon" | "category">;
  size?: keyof typeof ICON_PIXELS;
  /** The viewer may have chosen it: a withheld icon says so. */
  mine?: boolean;
}) {
  const pixels = ICON_PIXELS[size];
  const { colors } = useTheme();
  const url = pictureUrl(c.icon, pixels);
  return (
    <View
      className="items-center justify-center overflow-hidden bg-surface-2"
      style={[
        { width: pixels, height: pixels, borderRadius: Math.round(pixels * 0.3) },
        sticker(colors, "sm"),
        c.icon?.dominantColor ? { backgroundColor: c.icon.dominantColor } : null,
      ]}
    >
      {url ? (
        <OwnPicture
          image={c.icon}
          mine={mine}
          source={url}
          style={{ width: "100%", height: "100%" }}
          contentFit="cover"
        />
      ) : (
        <Text style={{ fontSize: Math.round(pixels * 0.5) }}>{categoryOf(c.category).emoji}</Text>
      )}
    </View>
  );
}

/** What a community is about: "🎽 部活・サークル". */
export function CategoryChip({ category }: { category: community.CommunityCategory }) {
  const { t } = useTranslation(NS);
  const { emoji, key } = categoryOf(category);
  return <Chip>{`${emoji} ${t(`category.${key}`)}`}</Chip>;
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
  const { colors } = useTheme();
  const Icon = VISIBILITY_ICONS[visibility];
  return (
    <Chip icon={<Icon size={12} color={colors["ink-soft"]} />}>
      {t(`visibility.${VISIBILITY_KEYS[visibility]}`)}
    </Chip>
  );
}

/** "123人" in the app's language. */
export function useMemberCount(): (count: number) => string {
  const { t, i18n } = useTranslation(NS);
  return (count) =>
    t("memberCount", {
      count,
      formatted: formatNumber(i18n.language, count),
    });
}

/**
 * A community in a list: its icon with a dot when something is unread, name, category and members.
 */
export function CommunityRow({
  community: c,
  own = false,
  found = false,
  trailing,
  testID,
}: {
  community: community.Community;
  /** In the list of the viewer's own: what they are in it stands at the end. */
  own?: boolean;
  /** In a list to choose from: it says what it is about, whether the viewer is in, and who may join. */
  found?: boolean;
  trailing?: ReactNode;
  testID?: string;
}) {
  const { t } = useTranslation(NS);
  const members = useMemberCount();
  const withEmoji = useEmojiText();
  const category = categoryOf(c.category);
  return (
    <Row
      testID={testID}
      link={`/g/${c.handle}`}
      leading={
        <View accessibilityLabel={c.viewer?.hasUnread ? t("unread") : undefined}>
          <CommunityIcon community={c} />
          {c.viewer?.hasUnread && <CornerDot />}
        </View>
      }
      title={
        <Text numberOfLines={1} className="shrink text-base font-bold text-ink">
          {withEmoji(c.name, 18)}
        </Text>
      }
      badges={
        found && (
          <>
            {isMember(c) && <Chip tone="lime">{t("joined")}</Chip>}
            {c.visibility !== community.CommunityVisibility.PUBLIC && (
              <VisibilityChip visibility={c.visibility} />
            )}
          </>
        )
      }
      below={
        found &&
        c.description !== "" && (
          <Text numberOfLines={2} className="text-sm leading-5 text-ink-soft">
            {withEmoji(c.description, 14)}
          </Text>
        )
      }
      note={`${category.emoji} ${t(`category.${category.key}`)} · ${members(c.memberCount)}`}
      trailing={trailing ?? (own && c.viewer && <RoleChip personRole={ROLE_KEYS[c.viewer.role]} />)}
    />
  );
}

/** Who wrote a post: a person, or the pseudonym they have in an anonymous thread. */
interface PostBy {
  author?: common.UserSummary;
  pseudonym?: community.Pseudonym;
}

/** The face of who wrote a post: theirs, or in an anonymous channel the pseudonym's emoji on its colour. */
export function PostFace({ author, pseudonym }: PostBy) {
  if (!pseudonym) return <UserFace user={author} size="sm" />;
  const color = safeColor(pseudonym.color);
  return (
    <View
      className="size-8 items-center justify-center rounded-lg bg-surface-3"
      style={color ? { backgroundColor: color } : null}
    >
      <Text className="text-base">{pseudonym.emoji || "🫥"}</Text>
    </View>
  );
}

/** Their name, or the pseudonym's: nothing else names who wrote an anonymous post. */
export function PostName({ author, pseudonym }: PostBy) {
  const { i18n } = useTranslation();
  if (!pseudonym) return <UserName user={author} size="sm" />;
  return (
    <Text numberOfLines={1} className="shrink text-sm font-black text-ink">
      {pseudonymName(pseudonym, i18n.language)}
    </Text>
  );
}

/** That what stands before it is anonymous: a board, or who wrote a post on one. */
export function AnonymousMark({
  on,
}: {
  /** On the brand's colour: a chosen chip. */ on?: boolean;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={t("anonymous.chip")}>
      <VenetianMask size={16} color={colors[on ? "on-brand" : "ink-soft"]} />
    </View>
  );
}

/** What an anonymous channel means, said where someone is about to post in one. */
export function AnonymousNotice() {
  const { t } = useTranslation(NS);
  return (
    <Notice icon={VenetianMask} title={t("anonymous.title")}>
      {t("anonymous.body")}
    </Notice>
  );
}

/** What a community or a thread is about, a chip for each tag. */
export function TagList({ tags }: { tags: readonly string[] }) {
  if (tags.length === 0) return null;
  return (
    <View testID="tags" className="flex-row flex-wrap gap-1.5">
      {tags.map((tag) => (
        <Chip key={tag}>{`#${tag}`}</Chip>
      ))}
    </View>
  );
}

/** Beside that name: that it is a pseudonym, and that the viewer is behind it. */
export function PostMarks(by: Pick<PostBy, "pseudonym"> & { mine?: boolean }) {
  const { t } = useTranslation(NS);
  return authorMarks(by).map((mark) =>
    mark === "mine" ? (
      <Chip key={mark} testID="post-mine" tone="brandSoft">
        {t("post.mine")}
      </Chip>
    ) : (
      <AnonymousMark key={mark} />
    ),
  );
}

/** Who wrote a post, and under the name when, over a post that is not a line. */
export function Byline({
  mine,
  at,
  edited,
  ...by
}: PostBy & {
  mine?: boolean;
  at: number;
  edited?: boolean;
}) {
  const { t, i18n } = useTranslation(NS);
  return (
    <View className="flex-row items-center gap-2">
      <PostFace {...by} />
      <View className="min-w-0 flex-1">
        <View className="flex-row items-center gap-x-1.5">
          <PostName {...by} />
          <PostMarks pseudonym={by.pseudonym} mine={mine} />
        </View>
        <Text className="text-xs text-ink-faint">
          {compactAge(i18n, at)}
          {edited && ` · ${t("post.edited")}`}
        </Text>
      </View>
    </View>
  );
}

/** The channel a thread is in. */
export function ChannelChip({ channel }: { channel: community.Channel }) {
  return (
    <Chip testID="thread-channel">{`${channel.emoji ? `${channel.emoji} ` : ""}${channel.name}`}</Chip>
  );
}

const FLAGS: Record<ThreadFlag, { tone?: ChipTone; Icon: LucideIcon }> = {
  pinned: { tone: "sun", Icon: Pin },
  announcement: { tone: "sky", Icon: Megaphone },
  locked: { Icon: Lock },
  hidden: { tone: "coral", Icon: ShieldQuestion },
};

/** What state a thread is in: pinned, an announcement, locked, waiting for review. */
export function ThreadFlags({ thread }: { thread: community.Thread }) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const flags = threadFlags(thread);
  if (flags.length === 0) return null;
  return (
    <View testID="thread-flags" className="flex-row flex-wrap gap-1.5">
      {flags.map((flag) => {
        const { tone, Icon } = FLAGS[flag];
        const color = tone ? INK_ON_BRIGHT : colors["ink-soft"];
        return (
          <Chip key={flag} tone={tone} icon={<Icon size={11} color={color} />}>
            {t(`thread.${flag}`)}
          </Chip>
        );
      })}
    </View>
  );
}

/** A number of a thread's card, after its icon. */
function CardFact({ icon: Icon, children }: { icon: LucideIcon; children: string }) {
  const { colors } = useTheme();
  return (
    <View className="flex-row items-center gap-1">
      <Icon size={14} color={colors["ink-soft"]} />
      <Text numberOfLines={1} className="text-xs font-bold text-ink-soft">
        {children}
      </Text>
    </View>
  );
}

/** The side of a card's picture. */
const PICTURE = 72;

/** One thread on a board: who, its title, a first look at it, how busy it is (`threadCard`). */
export function ThreadCard({
  thread,
  handle,
  channel,
}: {
  thread: community.Thread;
  handle: string;
  /** Shown when the list mixes channels. */
  channel?: community.Channel;
}) {
  const { t, i18n } = useTranslation(NS);
  const withEmoji = useEmojiText();
  const { at, picture, replies, likes, voters, tags, unread } = threadCard(thread);
  const url = pictureUrl(picture, PICTURE);
  return (
    <Pressable
      testID={`thread-${thread.shortId}`}
      accessibilityRole="button"
      onPress={() => router.push(`/g/${handle}/t/${thread.shortId}`)}
      className="mx-4 mb-3 gap-2 rounded-card bg-surface p-4 active:bg-surface-2"
    >
      <View className="flex-row items-center gap-2">
        <View className="min-w-0 flex-1">
          <Byline
            author={thread.author}
            pseudonym={thread.pseudonym}
            mine={thread.viewer?.mine}
            at={at}
          />
        </View>
        {channel && (
          <View className="max-w-[35%]">
            <ChannelChip channel={channel} />
          </View>
        )}
      </View>
      <View className="flex-row gap-3">
        <View className="min-w-0 flex-1 gap-1">
          <ThreadFlags thread={thread} />
          <Text className="text-base font-black text-ink">{withEmoji(thread.title, 20)}</Text>
          {thread.body !== "" && (
            <Text numberOfLines={2} className="text-sm leading-5 text-ink-soft">
              {withEmoji(thread.body, 17)}
            </Text>
          )}
        </View>
        {url && (
          <View
            testID="thread-picture"
            className="overflow-hidden rounded-2xl border-2 border-line bg-surface-3"
            style={{ width: PICTURE, height: PICTURE }}
          >
            <Image source={url} style={{ width: "100%", height: "100%" }} contentFit="cover" />
          </View>
        )}
      </View>
      {/* One line: the tags give way to the unread mark, which comes and goes with nothing moving. */}
      <View className="flex-row items-center gap-3">
        <View className="min-w-0 flex-1 flex-row items-center gap-3">
          <CardFact icon={MessageCircle}>{t("thread.replies", { count: replies })}</CardFact>
          <CardFact icon={Heart}>{compactCount(likes, i18n.language)}</CardFact>
          {voters !== undefined && (
            <View className="shrink">
              <CardFact icon={BarChart3}>{t("poll.voters", { count: voters })}</CardFact>
            </View>
          )}
          {tags.length > 0 && (
            <Text numberOfLines={1} className="min-w-0 flex-1 text-xs font-bold text-ink-faint">
              {tags.map((tag) => `#${tag}`).join(" ")}
            </Text>
          )}
        </View>
        {unread && (
          <View testID="thread-unread" className="flex-row items-center gap-1">
            <View className="size-2 rounded-full bg-pink" />
            <Text className="text-xs font-bold text-pink">
              {t(unread.label, { count: unread.count })}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

/** A community that is not on screen (yet): on its way, gone or not the caller's to see, or not read. */
export function CommunityMissing({ query }: { query: Parameters<typeof notRead>[0] }) {
  return (
    <View className="flex-1 bg-bg">
      <NotRead query={query} namespace={NS} />
    </View>
  );
}

/** A moment on the account's clock: "12月23日(水) 18:30", with its year in another one. */
export function useWhen(): (at: number) => string {
  const { i18n } = useTranslation(NS);
  const zone = useAccountTimeZone();
  return (at) => formatNearDate(i18n.language, at, "dayWeekdayTime", { zone });
}

/** A duration in words: "30秒", "10分", "7日", "ずっと" (0). */
export function useDurationLabel(): (seconds: number) => string {
  const { t } = useTranslation(NS);
  return (seconds) => {
    const { key, count } = durationParts(seconds);
    return t(`duration.${key}`, { count });
  };
}

/** A person in a line of facts: "@aoi". */
