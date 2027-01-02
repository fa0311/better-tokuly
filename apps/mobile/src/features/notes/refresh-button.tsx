import { Stack } from "expo-router";
import { RefreshCw } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { IconButton } from "#/components/icon-button";
import { useTheme } from "#/lib/theme";

type Refresh = () => Promise<unknown> | undefined;

/** Reads the notes again, as a pull does: every gesture has a button that does the same. */
export function RefreshButton({ refresh }: { refresh: Refresh }) {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  const [busy, setBusy] = useState(false);
  return (
    <IconButton
      testID="notes-refresh"
      look="bar"
      label={t("shell.refresh")}
      icon={<RefreshCw size={20} color={colors["ink-soft"]} />}
      disabled={busy}
      onPress={() => {
        setBusy(true);
        void Promise.resolve(refresh()).finally(() => setBusy(false));
      }}
    />
  );
}

/**
 * {@link RefreshButton} at the end of the page's header, with what else the page says there, as
 * `NotesPage` does on the web: the name of the page's thing for its title (the route's own until it
 * is read) and, before the button, its controls.
 */
export function RefreshInHeader({
  refresh,
  title,
  actions,
}: {
  refresh: Refresh;
  title?: string;
  actions?: ReactNode;
}) {
  return (
    <Stack.Screen
      options={{
        ...(title ? { title } : {}),
        headerRight: () => (
          <View className="flex-row items-center">
            {actions}
            <RefreshButton refresh={refresh} />
          </View>
        ),
      }}
    />
  );
}
