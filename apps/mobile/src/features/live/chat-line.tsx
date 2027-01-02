import { live } from "@tokuly/api";
import { compactCount } from "@tokuly/core/engagement";
import { canMention, chatTextParts, tierByLevel } from "@tokuly/core/live";
import { router } from "expo-router";
import { Swords } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View, type ViewStyle } from "react-native";
import { profileHref, UserFace, UserName, useIdentity, useNameOf } from "#/components/identity";
import { type LineMenuContent, MessageLine } from "#/components/message";
import { Notice } from "#/components/notice";
import { SentStamp } from "#/features/stamps/sent-stamp";

const { ChatMessageKind, ChatRole } = live;

/** A tier's colours for a gift: what it stands on, flat or the gradient of the top tier, and its words. */
export function tierColors(tier: live.GiftTier | undefined): { surface: ViewStyle; text: string } {
  if (!tier) return { surface: { backgroundColor: "#e4def5" }, text: "#17122b" };
  const surface =
    tier.gradientColors.length > 1
      ? { backgroundImage: `linear-gradient(100deg, ${tier.gradientColors.join(", ")})` }
      : { backgroundColor: tier.backgroundColor };
  return { surface, text: tier.textColor };
}

const ROLE_KEYS: Partial<Record<live.ChatRole, string>> = {
  [ChatRole.OWNER]: "owner",
  [ChatRole.MODERATOR]: "moderator",
  [ChatRole.SUBSCRIBER]: "subscriber",
};

/**
 * The author's name with the badge of their standing on the channel (spelled out, not only
 * coloured). In live chat a tap on the name mentions the person (where the reader can write and the
 * author has an account to mention); a long press, or a tap on the face, opens the profile.
 */
function AuthorName({
  message,
  onMention,
}: {
  message: live.ChatMessage;
  onMention?(message: live.ChatMessage): void;
}) {
  const { t } = useTranslation("live");
  const roleKey = ROLE_KEYS[message.role];
  const owner = message.role === ChatRole.OWNER;
  const moderator = message.role === ChatRole.MODERATOR;
  const href = profileHref(useIdentity({ author: message.author }));
  const mention = onMention && canMention(message) ? () => onMention(message) : undefined;
  return (
    <View className="flex-row items-center gap-1">
      <UserName
        testID="chat-author"
        author={message.author}
        size="sm"
        className={`font-black ${owner ? "text-live" : moderator ? "text-brand-strong" : "text-ink-soft"}`}
        onPress={mention}
        onLongPress={href && (() => router.push(href))}
      />
      {roleKey && (
        <Text
          className={`rounded px-1 text-[10px] font-black ${owner ? "bg-live text-[#17122b]" : moderator ? "bg-brand text-on-brand" : "bg-surface-3 text-ink-soft"}`}
        >
          {t(`chatRole.${roleKey}`)}
        </Text>
      )}
    </View>
  );
}

/** A gift (super chat) in the tier's colours: who, how many coins, and the words. */
export function GiftBubble({
  message,
  tiers,
  compact,
}: {
  message: live.ChatMessage;
  tiers: live.GiftTier[];
  /** One line: the chip above the chat. */
  compact?: boolean;
}) {
  const { t, i18n } = useTranslation("live");
  const gift = message.gift;
  const colors = tierColors(tierByLevel(tiers, gift?.tier ?? 0));
  const coins = compactCount(Number(gift?.coins ?? 0n), i18n.language);
  if (compact)
    return (
      <View
        testID="gift-highlight"
        className="h-8 max-w-40 flex-row items-center gap-1.5 rounded-full border-2 border-ink pr-3 pl-1"
        style={colors.surface}
      >
        <UserFace link={false} author={message.author} size="xs" />
        <Text numberOfLines={1} className="text-xs font-black" style={{ color: colors.text }}>
          🪙 {coins}
        </Text>
      </View>
    );
  return (
    <View
      testID="gift-bubble"
      className="overflow-hidden rounded-2xl border-2 border-ink"
      style={colors.surface}
    >
      {/* Drawn by hand: who gave it and how much, on the gift's colour. */}
      <View className="flex-row items-center gap-2 px-3 py-2">
        <UserFace author={message.author} size="sm" />
        <View className="min-w-0 flex-1">
          <UserName author={message.author} size="sm" color={colors.text} />
          <Text
            accessibilityLabel={t("gift.coinsLabel", { count: Number(gift?.coins ?? 0n), coins })}
            className="text-base font-black"
            style={{ color: colors.text }}
          >
            🪙 {coins}
          </Text>
        </View>
      </View>
      {message.text !== "" && (
        <Text
          className="border-t-2 border-black/15 px-3 py-2 text-sm font-bold"
          style={{ color: colors.text }}
        >
          {message.text}
        </Text>
      )}
    </View>
  );
}

/** Text with the `@handle`s in it marked; the reader's own stands out. */
function MessageText({ text, selfHandle }: { text: string; selfHandle?: string }) {
  return (
    <Text className="text-[15px] leading-snug text-ink">
      {chatTextParts(text, selfHandle).map((part, index) =>
        part.mention ? (
          <Text
            key={index}
            className={`font-black ${part.mine ? "bg-sun text-[#17122b]" : "text-brand-strong"}`}
          >
            {part.text}
          </Text>
        ) : (
          part.text
        ),
      )}
    </Text>
  );
}

/**
 * One line of the live chat: a message, a stamp, a gift or something the
 * server announces. A tap on
 * the name starts a reply, a long press on it or a tap on the face opens the profile.
 */
export function ChatLine({
  message,
  tiers,
  selfHandle,
  onMention,
  menu,
}: {
  message: live.ChatMessage;
  tiers: live.GiftTier[];
  /** The reader's handle in lower case, to mark lines that mention them. */
  selfHandle?: string;
  onMention?(message: live.ChatMessage): void;
  /** What can be done with it; unset where nothing can (a replay). */
  menu?(): LineMenuContent;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("live");

  if (message.kind === ChatMessageKind.NOTICE) {
    const notice = message.notice;
    if (notice?.kind !== live.ChatNoticeKind.RAID) return null;
    return (
      <View testID="chat-notice" className="px-3 py-1.5">
        <Notice tone="good" icon={Swords}>
          {t("chat.raidNotice", {
            count: Number(notice.viewerCount),
            name: nameOf({ channel: notice.channel }),
            formatted: compactCount(Number(notice.viewerCount), i18n.language),
          })}
        </Notice>
      </View>
    );
  }

  const { stamp } = message;
  // A gift is a card of its own, with who gave it on it.
  const gift = message.kind === ChatMessageKind.GIFT;
  return (
    <MessageLine
      look="stream"
      testID="chat-line"
      menuTestID="chat-line-more"
      className={gift ? "py-1.5" : undefined}
      face={!gift && <UserFace testID="chat-author-face" author={message.author} size="xs" />}
      name={!gift && <AuthorName message={message} onMention={onMention} />}
      menu={menu}
    >
      {(press) =>
        gift ? (
          <GiftBubble message={message} tiers={tiers} />
        ) : message.kind !== ChatMessageKind.STAMP ? (
          <MessageText text={message.text} selfHandle={selfHandle} />
        ) : stamp && (stamp.imageUrl || stamp.animationUrl) ? (
          <SentStamp stamp={stamp} size={72} onLongPress={press} />
        ) : (
          <Text className="text-sm text-ink-faint">{t("chat.stampGone")}</Text>
        )
      }
    </MessageLine>
  );
}
