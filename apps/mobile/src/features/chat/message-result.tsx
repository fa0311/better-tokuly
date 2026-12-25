import { type chat, toMillis } from "@tokuly/api";
import { shownSender } from "@tokuly/core/chat";
import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { UserFace, UserName } from "#/components/identity";
import { useWho } from "./data";
import { useNamedLink } from "./named-link";
import { contentText, dateTime } from "./text";

/** One message as a row of a result list: who, when, and the start of what they said. */
export function MessageResult({
  message,
  conversation,
  myId,
  onOpen,
  trailing,
}: {
  message: chat.Message;
  /** Undefined until it is read. */
  conversation: chat.Conversation | undefined;
  myId: string;
  onOpen(): void;
  trailing?: ReactNode;
}) {
  const link = useNamedLink(message.text);
  const who = useWho(message.conversationId);
  const sender = who(conversation ? shownSender(message, conversation) : message.sender);
  return (
    <View testID="message-result" className="flex-row items-center border-b border-line bg-surface">
      <Pressable
        testID={`result-${message.id}`}
        accessibilityRole="button"
        onPress={onOpen}
        className="min-h-14 flex-1 flex-row items-start gap-3 px-4 py-3 active:bg-surface-2"
      >
        <UserFace user={sender} size="sm" link={false} />
        <View className="min-w-0 flex-1">
          <View className="flex-row items-baseline gap-2">
            <View className="min-w-0 shrink">
              <UserName user={sender} link={false} size="sm" />
            </View>
            <Text className="text-[11px] font-bold text-ink-faint">
              {dateTime(toMillis(message.createdAt))}
            </Text>
          </View>
          <Text numberOfLines={2} className="text-sm text-ink-soft">
            {contentText(message, { myId, who }, link)}
          </Text>
        </View>
      </Pressable>
      {trailing}
    </View>
  );
}
