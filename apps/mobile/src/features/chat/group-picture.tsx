import { Image } from "expo-image";
import { Camera, Users } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";

/**
 * The picture a group is made with, and the button that chooses it: as the group will look, which is its
 * emoji while it has no picture (the web's `GroupIconPicker`).
 */
export function GroupPicture({
  url,
  emoji,
  busy,
  veil,
  onPress,
}: {
  /** The picture chosen. */
  url: string | undefined;
  emoji?: string;
  busy: boolean;
  /** What lies over a picture on its way. */
  veil: ReactNode;
  onPress(): void;
}) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  return (
    <Pressable
      testID="group-icon"
      accessibilityRole="button"
      accessibilityLabel={t("group.chooseIcon")}
      disabled={busy}
      onPress={onPress}
      className="size-20 rounded-[22px] bg-sky active:opacity-80"
      style={sticker(colors, "sm")}
    >
      <View className="flex-1 items-center justify-center overflow-hidden rounded-[19px]">
        {url ? (
          <Image
            testID="group-icon-chosen"
            source={{ uri: url }}
            contentFit="cover"
            style={{ width: "100%", height: "100%" }}
          />
        ) : emoji ? (
          <Text className="text-4xl">{emoji}</Text>
        ) : (
          <Users size={36} color={INK_ON_BRIGHT} />
        )}
        <View className="absolute right-0 bottom-0 size-7 items-center justify-center rounded-tl-xl bg-ink">
          <Camera size={16} color={colors.surface} />
        </View>
        {veil}
      </View>
    </Pressable>
  );
}
