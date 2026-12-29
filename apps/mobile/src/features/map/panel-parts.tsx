import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";

/** One part of a panel under its title, with what is added to it beside the title. */
export function PanelSection({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between gap-2">
        <Heading level={4} inLine="fills">
          {title}
        </Heading>
        {action}
      </View>
      {children}
    </View>
  );
}

/** What a part says while it has nothing. */
export function PanelEmpty({ emoji, title, body }: { emoji: string; title: string; body: string }) {
  return (
    <View className="items-center gap-1 px-4 py-3">
      <Text className="text-3xl">{emoji}</Text>
      <Text className="text-center text-sm font-black text-ink">{title}</Text>
      <Text className="text-center text-xs text-ink-soft">{body}</Text>
    </View>
  );
}

/** The room of a card that is still being read. */
export const PanelLoading = () => <View className="h-20 rounded-2xl bg-surface-2 opacity-60" />;
