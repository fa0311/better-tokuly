import { SmilePlus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { EmojiPicker } from "#/features/emoji/picker";
import { sticker, useTheme } from "#/lib/theme";

/**
 * The emoji that stands for a plan, a countdown or a counter: a few in one tap, and any other from the
 * picker behind the first tile, which shows it once it is chosen.
 */
export function EmojiChoice({
  quick,
  value,
  onChange,
  clears = true,
  onSheet,
  testID,
}: {
  quick: readonly string[];
  value: string;
  onChange(emoji: string): void;
  /** A tap on the chosen one takes it back. */
  clears?: boolean;
  /** On a card or a sheet, which has the tiles' usual paper. */
  onSheet?: boolean;
  testID: string;
}) {
  const { t } = useTranslation("plans");
  const { colors } = useTheme();
  const [picking, setPicking] = useState(false);
  const other = value !== "" && !quick.includes(value);
  const paper = onSheet ? "bg-surface-2" : "bg-surface";
  return (
    <View className="flex-row flex-wrap gap-2">
      <Pressable
        testID={`${testID}-any`}
        accessibilityRole="button"
        accessibilityLabel={t("plan.form.emoji")}
        accessibilityValue={{ text: value }}
        onPress={() => setPicking(true)}
        className={`size-11 items-center justify-center rounded-2xl ${other ? "bg-brand-soft" : paper}`}
        style={other ? sticker(colors, "sm") : undefined}
      >
        {other ? (
          <Text className="text-2xl leading-8">{value}</Text>
        ) : (
          <SmilePlus size={22} color={colors["ink-soft"]} />
        )}
      </Pressable>
      {quick.map((emoji) => {
        const chosen = value === emoji;
        return (
          <Pressable
            key={emoji}
            testID={`${testID}-${emoji}`}
            accessibilityRole="radio"
            accessibilityLabel={emoji}
            accessibilityState={{ selected: chosen }}
            onPress={() => onChange(chosen && clears ? "" : emoji)}
            className={`size-11 items-center justify-center rounded-2xl ${chosen ? "bg-brand-soft" : paper}`}
            style={chosen ? sticker(colors, "sm") : undefined}
          >
            <Text className="text-2xl leading-8">{emoji}</Text>
          </Pressable>
        );
      })}
      <EmojiPicker
        visible={picking}
        once
        custom={false}
        title={t("plan.form.emoji")}
        onPick={onChange}
        onClose={() => setPicking(false)}
      />
    </View>
  );
}
