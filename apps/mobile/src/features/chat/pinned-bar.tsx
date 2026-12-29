import { useInfiniteQuery } from "@tanstack/react-query";
import type { chat } from "@tokuly/api";
import { pinnedQuery, shownSender } from "@tokuly/core/chat";
import { router } from "expo-router";
import { Pin } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { UserName } from "#/components/identity";
import { useTheme } from "#/lib/theme";
import { messageClient, useWho } from "./data";
import { useNamedLink } from "./named-link";
import { contentText } from "./text";

/** The most recently pinned message, over the talk; opens the list of pins. */
export function PinnedBar({
  conversation,
  myId,
}: {
  conversation: chat.Conversation;
  myId: string;
}) {
  const { colors } = useTheme();
  const who = useWho(conversation.id);
  // Unread is quiet: the bar is a shortcut to the list of pins, which says it.
  const pinned = useInfiniteQuery(pinnedQuery(messageClient, conversation.id));
  const messages = pinned.data?.pages.flatMap((page) => page.messages) ?? [];
  const latest = messages[0];
  const link = useNamedLink(latest?.text);
  if (!latest) return null;
  return (
    <Pressable
      testID="pinned-bar"
      accessibilityRole="button"
      onPress={() => router.push({ pathname: "/chat/[id]/pins", params: { id: conversation.id } })}
      className="min-h-11 flex-row items-center gap-2 border-b border-line bg-surface px-4 py-2 active:bg-surface-2"
    >
      <Pin size={16} color={colors.brand} />
      <View className="max-w-[45%] shrink-0">
        <UserName user={who(shownSender(latest, conversation))} link={false} size="sm" />
      </View>
      <Text numberOfLines={1} className="min-w-0 flex-1 text-sm text-ink-soft">
        {contentText(latest, { myId, who }, link)}
      </Text>
      {messages.length > 1 && (
        <Text className="rounded-full bg-surface-2 px-2 text-xs font-bold text-ink-soft">
          {messages.length}
        </Text>
      )}
    </Pressable>
  );
}
