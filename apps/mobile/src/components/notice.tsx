import { CircleAlert, Info, type LucideIcon, TriangleAlert } from "lucide-react-native";
import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { ShortText } from "#/components/short-text";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";

const TONES = {
  info: { box: "bg-surface-2", ink: "ink-soft", icon: Info },
  good: { box: "bg-brand-soft", ink: "ink", icon: Info },
  warn: { box: "bg-sun", ink: undefined, icon: TriangleAlert },
  danger: { box: "bg-danger/10", ink: "word-danger", icon: CircleAlert },
} as const;

/**
 * A boxed remark in a page, that stays: `info` explains, `good` says what is in force or waits for the
 * person, `warn` what to be careful with, `danger` what went wrong. What was just done is a toast.
 */
export function Notice({
  tone = "info",
  icon: Icon = TONES[tone].icon,
  title,
  children,
  action,
  alert,
  testID,
}: {
  tone?: keyof typeof TONES;
  /** Its tone's own when left out; `null` for none. */
  icon?: LucideIcon | null;
  title?: string;
  /** What it says; anything but text brings its own look. */
  children?: ReactNode;
  /** What can be done about it, under it. */
  action?: ReactNode;
  /** It comes up while the screen is open: a screen reader says it. */
  alert?: boolean;
  testID?: string;
}) {
  const { colors } = useTheme();
  const { box, ink } = TONES[tone];
  // On the words, where there are some: a box around them is nothing a screen reader stops at.
  const spoken = title !== undefined || typeof children === "string";
  const role = alert ? "alert" : undefined;
  const color = ink ? colors[ink] : INK_ON_BRIGHT;
  return (
    <View
      testID={testID}
      accessibilityRole={spoken || !alert ? undefined : "alert"}
      className={`flex-row gap-2.5 rounded-2xl px-3.5 py-3 ${box}`}
    >
      {Icon && (
        <View className="pt-0.5">
          <Icon size={16} color={color} />
        </View>
      )}
      <View className="min-w-0 flex-1 gap-1">
        {title && (
          <ShortText accessibilityRole={role} className="text-sm font-black" style={{ color }}>
            {title}
          </ShortText>
        )}
        {typeof children === "string" ? (
          <Text
            accessibilityRole={title ? undefined : role}
            className="text-sm leading-5 font-bold"
            style={{ color }}
          >
            {children}
          </Text>
        ) : (
          children
        )}
        {action && <View className="mt-1 flex-row flex-wrap gap-2">{action}</View>}
      </View>
    </View>
  );
}
