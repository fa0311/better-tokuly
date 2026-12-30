import type { chat } from "@tokuly/api";
import { whoById } from "@tokuly/core/chat";
import { ChevronDown } from "lucide-react-native";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { UserFace } from "#/components/identity";
import { CountBadge } from "#/components/page";
import { sticker, useTheme } from "#/lib/theme";
import { useWho } from "./data";
import { useTyping } from "./live";

/** What stands over the messages of a talk, at the foot of their list. It takes no room, so nothing moves. */

/** There while the reader is away from the newest messages; counts what arrived meanwhile. */
export function JumpToLatest({ count, onPress }: { count: number; onPress(): void }) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  return (
    <Pressable
      testID="jump-to-latest"
      accessibilityRole="button"
      accessibilityLabel={t("message.jumpToLatest")}
      accessibilityValue={count > 0 ? { text: String(count) } : undefined}
      onPress={onPress}
      className="absolute right-3 bottom-3 size-11 items-center justify-center rounded-full bg-surface active:bg-surface-2"
      style={sticker(colors, "sm")}
    >
      <ChevronDown size={24} color={colors.ink} />
      {count > 0 && (
        <View pointerEvents="none" className="absolute -top-2 -right-1">
          <CountBadge count={count} />
        </View>
      )}
    </Pressable>
  );
}

function Dot({ after }: { after: number }) {
  const lifted = useSharedValue(0);
  useEffect(() => {
    lifted.value = withDelay(after, withRepeat(withTiming(1, { duration: 400 }), -1, true));
  }, [lifted, after]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: -4 * lifted.value }] }));
  return <Animated.View className="size-1.5 rounded-full bg-ink-faint" style={style} />;
}

/** Somebody is typing: their face, where their message will come. */
export function TypingPill({
  conversation,
  myId,
}: {
  conversation: chat.Conversation;
  myId: string;
}) {
  const { t } = useTranslation("chat");
  const who = useWho(conversation.id);
  const [first] = useTyping(conversation.id, myId);
  if (!first) return null;
  return (
    <View
      testID="typing-indicator"
      pointerEvents="none"
      accessible
      accessibilityLabel={t("typing.short")}
      className="absolute bottom-2 left-3 flex-row items-center gap-2 rounded-full border-2 border-line bg-surface py-1 pr-3 pl-1.5"
    >
      <UserFace user={whoById(conversation, first, who)} size="xs" link={false} />
      <View className="flex-row items-center gap-1 pt-1">
        <Dot after={0} />
        <Dot after={140} />
        <Dot after={280} />
      </View>
    </View>
  );
}
