import type { ReactNode } from "react";
import { View } from "react-native";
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

/** The room of a card that is still being read. */
export const PanelLoading = () => <View className="h-20 rounded-2xl bg-surface-2 opacity-60" />;
