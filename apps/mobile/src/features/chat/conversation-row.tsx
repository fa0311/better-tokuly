import { type chat, toMillis } from "@tokuly/api";
import {
  groupFaces,
  isGroup,
  isMuted,
  isSecret,
  isUnread,
  peerOf,
  REQUEST_SAID,
  type RequestStep,
  requestOf,
  unsentIn,
  viewerIdIn,
} from "@tokuly/core/chat";
import { ArrowUpToLine, AtSign, BellOff, Lock } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Chip } from "#/components/card";
import { DecisionPlace } from "#/components/decided";
import { FACE_PIXELS, type FaceSize, FaceTiles, UserFace, UserName } from "#/components/identity";
import { faceRadius } from "#/components/identity/tint";
import { CountBadge, Row, RowBlock } from "#/components/page";
import { sticker, useTheme } from "#/lib/theme";
import { AnonymousMark } from "./anonymous";
import { useUnreadOf, useWho } from "./data";
import { useTyping } from "./live";
import { useNamedLink } from "./named-link";
import { useGoToChat, useIsBeside } from "./open-beside";
import { useOutgoing } from "./outbox";
import { RequestSteps } from "./request-steps";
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
        className="items-center justify-center bg-surface"
        style={[
          { width: side, height: side, borderRadius: faceRadius(side) },
          sticker(colors, "sm"),
        ]}
      >
        <Text allowFontScaling={false} style={{ fontSize: side * 0.5, color: colors.ink }}>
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
  return <UserFace link={false} user={user} size={size} outlined />;
}

/** One conversation in a list: who, the newest message, when, and how much is unread. */
export function ConversationRow({
  conversation,
  accountId,
  said,
  onStep,
  onLongPress,
}: {
  conversation: chat.Conversation;
  accountId: string;
  /** What was done with its request in this list. */
  said?: string;
  onStep(step: RequestStep): void;
  onLongPress(): void;
}) {
  const titleOf = useTitleOf();
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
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
  const unsent = unsentIn(useOutgoing(conversation.id));
  const request = requestOf(conversation);
  // Declined or taken back, it is no talk of the viewer's any more.
  const left = said !== undefined && said !== t(REQUEST_SAID.accept);
  const row = (
    <Row
      testID={`conversation-${title}`}
      accessibilityHint={
        unread.count > 0 ? String(unread.count) : unread.marked ? t("list.markedUnread") : undefined
      }
      selected={beside}
      onPress={left ? undefined : () => goTo(conversation.id)}
      menu={onLongPress}
      menuBusy={said !== undefined}
      name={title}
      leading={<ConversationAvatar conversation={conversation} myId={myId} />}
      title={
        isGroup(conversation) ? title : <UserName link={false} user={peerOf(conversation, myId)} />
      }
      badges={
        <>
          {isGroup(conversation) && (
            <Text className="text-xs font-bold text-ink-faint">{conversation.memberCount}</Text>
          )}
          <AnonymousMark conversation={conversation} />
          {isSecret(conversation) && (
            <Lock size={13} color={colors["ink-faint"]} accessibilityLabel={t("secret.badge")} />
          )}
          {muted && (
            <BellOff size={13} color={colors["ink-faint"]} accessibilityLabel={t("list.muted")} />
          )}
          {viewer?.pinned && (
            <ArrowUpToLine
              size={13}
              color={colors["ink-faint"]}
              accessibilityLabel={t("list.pinned")}
            />
          )}
          <Text className="ml-auto text-xs font-bold text-ink-faint">
            {listTime(toMillis(conversation.lastActivityAt))}
          </Text>
        </>
      }
      below={
        <View className="flex-row items-center gap-2">
          <Text
            numberOfLines={1}
            className={`flex-1 text-sm ${
              conversation.activeCallId
                ? "font-bold text-success"
                : unsent
                  ? `font-bold ${unsent === "failed" ? "text-danger" : "text-ink-soft"}`
                  : typing
                    ? "font-bold text-brand"
                    : isUnread(unread)
                      ? "font-bold text-ink"
                      : "text-ink-soft"
            }`}
          >
            {conversation.activeCallId
              ? t("list.inCall")
              : unsent
                ? t(unsent === "failed" ? "message.failed" : "list.unsentWaits")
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
          {unread.mentions > 0 && (
            <View
              testID={`mentioned-${title}`}
              accessible
              accessibilityLabel={t("list.mentioned")}
              className="size-5 items-center justify-center rounded-full bg-brand"
            >
              <AtSign size={12} color={colors["on-brand"]} />
            </View>
          )}
          {unread.count > 0 && (
            <CountBadge testID={`unread-${title}`} count={unread.count} quiet={muted} />
          )}
          {/* Marked by the viewer with nothing new in it: a dot, in the place of the count. */}
          {unread.marked && unread.count === 0 && (
            <View testID={`unread-mark-${title}`} className="size-5 items-center justify-center">
              <View className={`size-2.5 rounded-full ${muted ? "bg-ink-faint" : "bg-pink"}`} />
            </View>
          )}
        </View>
      }
    />
  );
  if (!request && said === undefined) return row;
  return (
    <RowBlock>
      {row}
      <View className="flex-row items-center gap-2 pr-4 pb-3 pl-[76px]">
        {request === "waits" && said === undefined && (
          <Chip testID="request-waiting">{t("request.waiting")}</Chip>
        )}
        <DecisionPlace said={said} className="flex-1">
          <View className="flex-row items-center gap-2">
            <RequestSteps
              conversation={conversation}
              size="sm"
              testID={`-${title}`}
              onStep={onStep}
            />
          </View>
        </DecisionPlace>
      </View>
    </RowBlock>
  );
}
