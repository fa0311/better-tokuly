import { Text } from "react-native";

/** Over a group of rows in a list of people. */
export function Heading({ children }: { children: string }) {
  return (
    <Text
      accessibilityRole="header"
      className="px-5 pt-3 pb-1.5 text-xs font-black tracking-wider text-ink-soft uppercase"
    >
      {children}
    </Text>
  );
}
