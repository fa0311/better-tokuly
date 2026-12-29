import { ownAddress } from "@tokuly/core/hosts";
import { SETTINGS_GROUPS, type SettingsGroup } from "@tokuly/core/navigation";
import { SIGN_OUT } from "@tokuly/core/settings";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { router } from "expo-router";
import { LogOut } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { Page, Row, Section } from "#/components/page";
import { signOut } from "#/features/session/session";
import { SERVER_URL } from "#/lib/config";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { appVersion } from "#/platform/device";
import { rowsOf, useGroupAttention } from "#/seams/settings";
import { SettingIcon } from "./setting-icon";

/** One group: its page, or the one page of a group of one. What waits in one of them is said here too. */
function GroupRow({ group }: { group: SettingsGroup }) {
  const { t } = useTranslation("common");
  const attention = useGroupAttention(group.id);
  const rows = rowsOf(group.id);
  return (
    <Row
      testID={`settings-group-${group.id}`}
      leading={<SettingIcon icon={group.icon} tint={group.tint} />}
      title={t(group.label)}
      note={attention ?? t(group.hint)}
      attention={Boolean(attention)}
      onPress={() => {
        const [only, ...more] = rows;
        if (only && more.length === 0) only.onPress();
        else router.push(`/settings/group/${group.id}`);
      }}
    />
  );
}

/**
 * The settings: the eight groups of `@tokuly/core/navigation`, as on the web. Then signing out
 * (only here) and the version.
 */
export function SettingsScreen() {
  const { t } = useTranslation("mobile");
  const { t: ts } = useTranslation("settings");
  const { t: tc } = useTranslation("common");
  const { colors } = useTheme();
  // Offline, the other devices are signed out later: the person is told, not left to assume.
  const signOutEverywhere = async () => {
    const { everywherePending } = await signOut(true);
    if (everywherePending) say(SETTINGS_ANSWERS, "data.signOut.everywherePending");
  };
  const [askingSignOut, setAskingSignOut] = useState(false);
  const confirmSignOut = () => setAskingSignOut(true);
  return (
    <Page testID="settings-screen">
      <Section>
        {SETTINGS_GROUPS.map((group) => (
          <GroupRow key={group.id} group={group} />
        ))}
      </Section>
      <Section>
        <Row
          testID="settings-sign-out"
          leading={<LogOut size={20} color={colors.danger} />}
          title={ts("home.signOut")}
          danger
          onPress={confirmSignOut}
        />
      </Section>
      <ActionSheet
        visible={askingSignOut}
        title={ts(SIGN_OUT.ask)}
        actions={[
          {
            key: "sign-out",
            label: ts(SIGN_OUT.choices.here.label),
            destructive: true,
            onPress: () => void signOut(),
          },
          {
            key: "sign-out-all",
            label: ts(SIGN_OUT.choices.everywhere.label),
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
