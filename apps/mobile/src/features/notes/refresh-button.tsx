import { Stack } from "expo-router";
import { RefreshCw } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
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

/** {@link RefreshButton} in the page's header. */
export function RefreshInHeader({ refresh }: { refresh: Refresh }) {
  return <Stack.Screen options={{ headerRight: () => <RefreshButton refresh={refresh} /> }} />;
}
