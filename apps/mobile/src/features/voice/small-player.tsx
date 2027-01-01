import type { VoiceSession } from "@tokuly/core/voice";
import { Mic, MicOff, PhoneOff } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
import { Pressable } from "react-native-gesture-handler";
import { StaysOver } from "#/components/urgent";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { voice } from "./session";

/**
 * The voice room the person is in, small, over every other screen and what fills one (a photo): which one,
 * how it is there, the microphone and the way out. The same for every kind of room; `onOpen` goes back to its screen.
 */
export function SmallPlayer({
  active,
  title,
  line,
  onOpen,
}: {
  active: VoiceSession;
  title: string;
  line: string;
  onOpen(): void;
}) {
  const { t } = useTranslation("voice");
  const { colors } = useTheme();
  const withEmoji = useEmojiText();
  return (
    <StaysOver testID="voice-small">
      <View
        className="flex-row items-center gap-1.5 rounded-[28px] bg-[#17122b] py-1.5 pr-1.5 pl-3"
        style={sticker(colors, "sm")}
      >
        <Pressable
          testID="voice-small-open"
          accessibilityRole="button"
          accessibilityLabel={
            active.kind === "call" ? t("small.open.call") : t("small.open.room", { title })
          }
          onPress={onOpen}
          style={styles.open}
        >
          {active.emoji ? (
            <Text>{active.emoji}</Text>
          ) : (
            <View className="size-2.5 rounded-full bg-live" />
          )}
          <View className="shrink">
            <Text numberOfLines={2} className="text-sm leading-[18px] font-black text-white">
              {withEmoji(title, 16)}
            </Text>
            <Text
              className="text-[11px] font-bold text-white/70"
              style={{ fontVariant: ["tabular-nums"] }}
            >
              {line}
            </Text>
          </View>
        </Pressable>
        {active.mayTalk && (
          <Pressable
            testID="voice-small-mic"
            accessibilityRole="button"
            accessibilityLabel={t(active.micOn ? "screen.mute" : "screen.unmute")}
            accessibilityState={{ selected: active.micOn }}
            disabled={active.phase !== "connected"}
            onPress={() => void voice.toggleMicrophone()}
            hitSlop={4}
            style={[
              styles.round,
              { backgroundColor: active.micOn ? "rgba(255,255,255,0.2)" : "#ffffff" },
              active.phase !== "connected" && { opacity: 0.4 },
            ]}
          >
            {active.micOn ? (
              <Mic size={16} color="#ffffff" />
            ) : (
              <MicOff size={16} color="#17122b" />
            )}
          </Pressable>
        )}
        <Pressable
          testID="voice-small-leave"
          accessibilityRole="button"
          accessibilityLabel={t(`screen.leave.${active.kind}`)}
          onPress={() => void voice.leave()}
          hitSlop={4}
          style={[styles.round, { backgroundColor: colors.danger }]}
        >
          <PhoneOff size={16} color={INK_ON_BRIGHT} />
        </Pressable>
      </View>
    </StaysOver>
  );
}

const styles = StyleSheet.create({
  open: { flexShrink: 1, flexDirection: "row", alignItems: "center", gap: 8 },
  round: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
  },
});
