import { X } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useTheme } from "#/lib/theme";

/** The height of a suggestion, and of the room a section keeps for one that is not there. */
export const LINE_HEIGHT = 56;

/** One suggestion. Its parts have the names of a `Row`'s, which is what a result is. */
export function Line({
  leading,
  title,
  badges,
  note,
  trailing,
  onPress,
  onForget,
  forgets,
  testID,
}: {
  leading: ReactNode;
  title: ReactNode;
  /** After the title, on its line. */
  badges?: ReactNode;
  /** What it belongs to or where it is, under the title. */
  note?: string;
  trailing?: ReactNode;
  onPress(): void;
  /** Takes it out of the recent searches. */
  onForget?(): void;
  /** What is forgotten then. */
  forgets?: string;
  testID: string;
}) {
  const { t } = useTranslation("search");
  const { colors } = useTheme();
  return (
    // Drawn by hand: a suggestion has one height, so that an answer that arrives moves nothing
    <Pressable
      testID={testID}
      accessibilityRole="button"
      onPress={onPress}
      style={{ height: LINE_HEIGHT }}
      className="flex-row items-center gap-3 border-b border-line bg-surface px-4 active:bg-surface-2"
    >
      {leading}
      <View className="min-w-0 flex-1">
        <View className="min-w-0 flex-row items-center gap-1.5">
          {typeof title === "string" ? (
            <Text numberOfLines={1} className="shrink text-base font-bold text-ink">
              {title}
            </Text>
          ) : (
            title
          )}
          {badges}
        </View>
        {note ? (
          <Text numberOfLines={1} className="text-xs font-bold text-ink-soft">
            {note}
          </Text>
        ) : null}
      </View>
      {trailing}
      {onForget ? (
        <Pressable
          testID={`${testID}-forget`}
          accessibilityRole="button"
          accessibilityLabel={t("recent.forget", { query: forgets })}
          // As wide as a thumb, to the edge of the line: beside it the search itself is run.
          className="-mr-4 h-full w-12 items-center justify-center active:bg-surface-2"
          onPress={onForget}
        >
          <X size={16} color={colors["ink-faint"]} />
        </Pressable>
      ) : null}
    </Pressable>
  );
}
