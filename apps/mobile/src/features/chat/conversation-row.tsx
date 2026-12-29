import { chat, toMillis } from "@tokuly/api";
import {
  groupFaces,
  isGroup,
  isMuted,
  isSecret,
  isUnread,
  peerOf,
  viewerIdIn,
} from "@tokuly/core/chat";
import { ArrowUpToLine, BellOff, Lock } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { FACE_PIXELS, type FaceSize, FaceTiles, UserFace, UserName } from "#/components/identity";
import { faceRadius } from "#/components/identity/tint";
import { useTheme } from "#/lib/theme";
import { useConversationActions } from "./actions";
import { AnonymousMark } from "./anonymous";
import { useUnreadOf, useWho } from "./data";
import { useTyping } from "./live";
import { useNamedLink } from "./named-link";
import { useGoToChat, useIsBeside } from "./open-beside";
import { listTime, previewText, useTitleOf } from "./text";

/**
 * The face of a conversation: the other person, a group's icon, else its emoji, or the faces of its first
 * members when it has neither (its name's initial while it has too few of them).
 */
export function ConversationAvatar({
  conversation,
  myId,
  size = "md",
}: {
  conversation: chat.Conversation;
  myId: string;
  size?: FaceSize;
}) {
  const titleOf = useTitleOf();
  const who = useWho(conversation.id);
  const { colors } = useTheme();
  if (isGroup(conversation) && !conversation.icon?.url && conversation.emoji) {
    const side = FACE_PIXELS[size];
    return (
      <View
        className="items-center justify-center bg-surface-2"
        style={{ width: side, height: side, borderRadius: faceRadius(side) }}
      >
        <Text allowFontScaling={false} style={{ fontSize: side * 0.55, color: colors.ink }}>
          {conversation.emoji}
        </Text>
      </View>
    );
  }
  const faces = isGroup(conversation) && !conversation.icon?.url ? groupFaces(conversation) : [];
  if (faces.length > 0)
    return <FaceTiles people={faces.map((member) => ({ user: who(member) }))} size={size} />;
  const user = isGroup(conversation)
    ? {
        id: conversation.id,
        displayName: titleOf(conversation, myId),
        handle: "",
        avatar: conversation.icon,
        deleted: false,
      }
    : peerOf(conversation, myId);
  return <UserFace link={false} user={user} size={size} />;
}

/** One conversation in a list: who, the newest message, when, and how much is unread. */
export function ConversationRow({
  conversation,
  accountId,
  onLongPress,
}: {
  conversation: chat.Conversation;
  accountId: string;
  onLongPress(): void;
}) {
  const titleOf = useTitleOf();
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const actions = useConversationActions();
  const goTo = useGoToChat();
  const beside = useIsBeside(conversation.id);
  const myId = viewerIdIn(conversation, accountId);
  const who = useWho(conversation.id);
  const viewer = conversation.viewer;
  const unread = useUnreadOf(conversation);
  const muted = isMuted(viewer);
  const title = titleOf(conversation, myId);
  const link = useNamedLink(isSecret(conversation) ? undefined : conversation.lastMessage?.text);
  const typing = useTyping(conversation.id, myId).length > 0;
  const row = (
    <Pressable
      testID={`conversation-${title}`}
      accessibilityRole="button"
      accessibilityHint={
        unread.count > 0 ? String(unread.count) : unread.marked ? t("list.markedUnread") : undefined
      }
      accessibilityState={{ selected: beside }}
      onPress={() => goTo(conversation.id)}
      onLongPress={onLongPress}
      className={`flex-row items-center gap-3 px-4 py-3 ${beside ? "bg-brand-soft" : "bg-surface"}`}
    >
      <ConversationAvatar conversation={conversation} myId={myId} />
      <View className="min-w-0 flex-1 gap-0.5">
        <View className="flex-row items-center gap-1.5">
          {isGroup(conversation) ? (
            <Text numberOfLines={1} className="shrink font-black text-ink">
              {title}
            </Text>
          ) : (
            <UserName link={false} user={peerOf(conversation, myId)} />
          )}
          {isGroup(conversation) && (
            <Text className="text-xs font-bold text-ink-faint">{conversation.memberCount}</Text>
          )}
          <AnonymousMark conversation={conversation} />
          {isSecret(conversation) && (
            <Lock size={13} color={colors["ink-faint"]} accessibilityLabel={t("secret.badge")} />
          )}
          {viewer?.pinned && (
            <ArrowUpToLine
              size={13}
              color={colors["ink-faint"]}
              accessibilityLabel={t("list.pinned")}
            />
          )}
          {muted && (
            <BellOff size={13} color={colors["ink-faint"]} accessibilityLabel={t("list.muted")} />
          )}
          <Text className="ml-auto text-xs font-bold text-ink-faint">
            {listTime(toMillis(conversation.lastActivityAt))}
          </Text>
        </View>
        <View className="flex-row items-center gap-2">
          <Text
            numberOfLines={1}
            className={`flex-1 text-sm ${
              conversation.activeCallId
                ? "font-bold text-success"
                : typing
                  ? "font-bold text-brand"
                  : isUnread(unread)
                    ? "font-black text-ink"
                    : "font-bold text-ink-soft"
            }`}
          >
            {conversation.activeCallId
              ? t("list.inCall")
              : typing
                ? t("typing.short")
                : isSecret(conversation)
                  ? t("secret.preview")
                  : previewText(
                      conversation.lastMessage,
                      { myId, who },
                      isGroup(conversation),
                      link,
                    )}
          </Text>
          {unread.count > 0 && (
            <View
              testID={`unread-${title}`}
              className={`min-w-6 items-center rounded-full px-2 py-0.5 ${muted ? "bg-ink-faint" : "bg-brand"}`}
            >
              <Text className="text-xs font-black text-on-brand">
                {unread.mentions > 0 ? "@" : ""}
                {unread.count > 99 ? "99+" : unread.count}
              </Text>
            </View>
          )}
          {/* Marked by the viewer with nothing new in it: a dot, in the place of the count. */}
          {unread.marked && unread.count === 0 && (
            <View
              testID={`unread-mark-${title}`}
              className="h-5 min-w-6 items-center justify-center"
            >
              <View className={`size-2.5 rounded-full ${muted ? "bg-ink-faint" : "bg-brand"}`} />
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
  return (
    <View className="border-b border-line bg-surface">
      {row}
      {viewer?.requestState === chat.RequestState.PENDING && (
        <View className="flex-row gap-2 pr-4 pb-3 pl-[76px]">
          <Button
            size="sm"
            testID={`request-accept-${title}`}
            onPress={() => void actions.respond(conversation, true)}
          >
            {t("request.accept")}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            testID={`request-decline-${title}`}
            onPress={() => void actions.respond(conversation, false)}
          >
            {t("request.decline")}
          </Button>
        </View>
      )}
    </View>
  );
}
