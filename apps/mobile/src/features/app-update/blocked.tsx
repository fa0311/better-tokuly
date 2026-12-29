import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Heading } from "#/components/block";
import { LogoMark } from "#/components/logo";
import { Column } from "#/lib/layout";

/** What the whole app shows when nothing in it can work: why, and what to do about it. */
export function Blocked({
  testID,
  title,
  body,
  children,
}: {
  testID: string;
  title: string;
  body: string;
  children?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View
      testID={testID}
      accessibilityViewIsModal
      style={{ flex: 1, paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }}
      className="bg-bg"
    >
      <Column width="narrow">
        <View className="flex-1 items-center justify-center gap-4 px-8">
          <LogoMark size={72} />
          <Heading level={1} centered>
            {title}
          </Heading>
          <Text className="text-center text-base text-ink-soft">{body}</Text>
          {children}
        </View>
      </Column>
    </View>
  );
}
