import { ownAddress } from "@tokuly/core/hosts";
import { SETTINGS_GROUPS } from "@tokuly/core/navigation";
import { LogOut } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { Page, Row, Section } from "#/components/page";
import { toast } from "#/components/toast";
import { NAV_ICONS } from "#/features/navigation/nav-icon";
import { signOut } from "#/features/session/session";
import { SERVER_URL } from "#/lib/config";
import { useTheme } from "#/lib/theme";
import { appVersion } from "#/platform/device";
import { rowsOf, SETTINGS_CARDS, type SettingsEntry } from "#/seams/settings";

const nothingWaits = () => undefined;

function SettingRow({ row }: { row: SettingsEntry }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const Icon = NAV_ICONS[row.icon];
  const useAttention = row.useAttention ?? nothingWaits;
  const attention = useAttention();
  return (
    <Row
      testID={`settings-${row.id}`}
      icon={<Icon size={20} color={attention ? colors.pink : colors.ink} />}
      label={t(row.label)}
      hint={attention ?? t(row.hint)}
      onPress={row.onPress}
    />
  );
}

/**
 * The settings in the eight groups of `@tokuly/core/navigation`, as on the web, each a titled
 * section of the features' rows (`#/seams/settings`); what the app does not have yet opens on
 * the web, signed in. Then the cards, signing out (only here) and the version.
 */
export function SettingsScreen() {
  const { t } = useTranslation("mobile");
  const { t: tc } = useTranslation("common");
  const { colors } = useTheme();
  // Offline, the other devices are signed out later: the person is told, not left to assume.
  const signOutEverywhere = async () => {
    const { everywherePending } = await signOut(true);
    if (everywherePending) toast(t("settings.signOutAllPending"));
  };
  const [askingSignOut, setAskingSignOut] = useState(false);
  const confirmSignOut = () => setAskingSignOut(true);
  return (
    <Page testID="settings-screen">
      {SETTINGS_GROUPS.map((group) => {
        const rows = rowsOf(group.id);
        if (rows.length === 0) return null;
        return (
          <View key={group.id} testID={`settings-group-${group.id}`}>
            <Section title={tc(group.label)}>
              {rows.map((row) => (
                <SettingRow key={row.id} row={row} />
              ))}
            </Section>
          </View>
        );
      })}
      <Text className="px-1 text-xs text-ink-soft">{t("settings.webNote")}</Text>
      {SETTINGS_CARDS.map((card) => (
        <card.Component key={card.id} />
      ))}
      <Section>
        <Row
          testID="settings-sign-out"
          icon={<LogOut size={20} color={colors.danger} />}
          label={t("settings.signOut")}
          danger
          onPress={confirmSignOut}
        />
      </Section>
      <ActionSheet
        visible={askingSignOut}
        title={t("settings.signOutConfirm")}
        actions={[
          {
            key: "sign-out",
            label: t("settings.signOut"),
            destructive: true,
            onPress: () => void signOut(),
          },
          {
            key: "sign-out-all",
            label: t("settings.signOutAll"),
            destructive: true,
            onPress: () => void signOutEverywhere(),
          },
          { key: "cancel", label: tc("actions.cancel"), onPress: () => {} },
        ]}
        onClose={() => setAskingSignOut(false)}
      />
      <View className="items-center gap-1 pt-4">
        <Text className="text-xs text-ink-faint">
          {t("settings.version", { version: appVersion })}
        </Text>
        <Text className="text-xs text-ink-faint">
          {t("settings.server", { url: ownAddress(SERVER_URL) })}
        </Text>
      </View>
    </Page>
  );
}
