import { Search, X } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, TextInput, View } from "react-native";
import { useTheme } from "#/lib/theme";

/**
 * A search over what the screen lists, with a way to clear it; it fills the row it stands in. A
 * search is no draft: a sheet closes over it unasked.
 */
export function SearchField({
  value,
  onChange,
  placeholder,
  testID,
}: {
  value: string;
  onChange(value: string): void;
  placeholder: string;
  testID: string;
}) {
  const { t } = useTranslation("common");
  const { colors } = useTheme();
  return (
    <View className="h-11 min-w-0 flex-1 flex-row items-center gap-2 rounded-full border-2 border-line bg-surface pl-4">
      <Search size={18} color={colors["ink-faint"]} />
      <TextInput
        testID={testID}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors["ink-faint"]}
        accessibilityLabel={placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={64}
        returnKeyType="search"
        className="h-full min-w-0 flex-1 py-0 text-base text-ink"
      />
      {value !== "" && (
        <Pressable
          testID={`${testID}-clear`}
          accessibilityRole="button"
          accessibilityLabel={t("actions.clearText")}
          onPress={() => onChange("")}
          className="size-11 items-center justify-center"
        >
          <X size={18} color={colors["ink-soft"]} />
        </Pressable>
      )}
    </View>
  );
}
