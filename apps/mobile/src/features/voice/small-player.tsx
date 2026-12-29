import type { VoiceSession } from "@tokuly/core/voice";
import { Mic, MicOff, PhoneOff } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { sticker, useTheme } from "#/lib/theme";
import { voice } from "./session";

/** Above the tab bar and the bars at the bottom of screens (a composer, a room's controls). */
const ABOVE_BOTTOM_BARS = 76;

/**
 * The voice room the person is in, small, over every other screen: which one, how it is there, the
 * microphone and the way out. The same for every kind of room; `onOpen` goes back to its screen.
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
  const insets = useSafeAreaInsets();
  return (
    <View
      testID="voice-small"
      className="absolute left-3 flex-row items-center gap-1.5 self-start rounded-full bg-[#17122b] py-1.5 pr-1.5 pl-3"
      style={[
        { bottom: insets.bottom + ABOVE_BOTTOM_BARS, maxWidth: "90%", zIndex: 40, elevation: 8 },
        sticker(colors, "sm"),
      ]}
    >
      <Pressable
        testID="voice-small-open"
        accessibilityRole="button"
        accessibilityLabel={
          active.kind === "call" ? t("small.open.call") : t("small.open.room", { title })
        }
        onPress={onOpen}
        className="shrink flex-row items-center gap-2"
      >
        {active.emoji ? (
          <Text>{active.emoji}</Text>
        ) : (
          <View className="size-2.5 rounded-full bg-live" />
        )}
        <View className="shrink">
          <Text numberOfLines={1} className="text-sm font-black text-white">
            {title}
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
          className={`size-9 items-center justify-center rounded-full ${active.micOn ? "bg-white/20" : "bg-white"} ${active.phase === "connected" ? "" : "opacity-40"}`}
        >
          {active.micOn ? <Mic size={16} color="#ffffff" /> : <MicOff size={16} color="#17122b" />}
        </Pressable>
      )}
      <Pressable
        testID="voice-small-leave"
        accessibilityRole="button"
        accessibilityLabel={t(`screen.leave.${active.kind}`)}
        onPress={() => void voice.leave()}
        hitSlop={4}
        className="size-9 items-center justify-center rounded-full bg-danger"
      >
        <PhoneOff size={16} color="#ffffff" />
      </Pressable>
    </View>
  );
}
