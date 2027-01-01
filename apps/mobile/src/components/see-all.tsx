import { type Href, router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text } from "react-native";
import { useTheme } from "#/lib/theme";

/** To the finger it is 44 high: its line of words is 20. */
const REACH = { top: 12, bottom: 12, left: 8, right: 8 };

/**
 * The quiet way on from a part of a page, as the web's: to all of what it shows the first of, or, with words of its
 * own, to the page it belongs to. Beside a `Heading` it is its `action`, and makes no heading taller. `under` the part
 * it has a line of its own, at its start unless `at` says otherwise.
 *
 *   <Heading action={<SeeAll href="/wallet/history" />}>
 */
export function SeeAll({
  href,
  onPress,
  under,
  at = "start",
  children,
  testID,
}: {
  under?: boolean;
  at?: keyof typeof AT;
  children?: string;
  testID?: string;
} & (
  | { href: Href; onPress?: never }
  /** Where all of it is on the same page: a tab, a sheet. */
  | { href?: never; onPress(): void }
)) {
  const { t } = useTranslation("common");
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole={href ? "link" : "button"}
      hitSlop={under ? undefined : REACH}
      onPress={href ? () => router.push(href) : onPress}
      className={`flex-row items-center gap-0.5 active:opacity-70 ${under ? `min-h-11 ${AT[at]}` : "shrink-0"}`}
    >
      <Text className="shrink text-sm font-bold text-brand">{children ?? t("seeAll")}</Text>
      <ChevronRight size={16} color={colors["word-brand"]} />
    </Pressable>
  );
}

const AT = { start: "self-start", middle: "self-center", end: "self-end" } as const;
