import { ownAddress } from "@tokuly/core/hosts";
import { SETTINGS_GROUPS, type SettingsGroup } from "@tokuly/core/navigation";
import { SIGN_OUT } from "@tokuly/core/settings";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { router } from "expo-router";
import { LogOut } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ConfirmDialog } from "#/components/confirm";
import { Page, Row, Section } from "#/components/page";
import { toast } from "#/components/toast";
import { signOut } from "#/features/session/session";
import { SERVER_URL } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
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
  const { colors } = useTheme();
  // Offline, the other devices are signed out later: the person is told, not left to assume.
  const leave = async (everywhere: boolean) => {
    setLeaving(true);
    try {
      const { everywherePending } = await signOut(everywhere);
      if (everywherePending) say(SETTINGS_ANSWERS, "data.signOut.everywherePending");
    } catch (error) {
      // The phone refused to write its storage: still signed in, and told so.
      toast.error(errorMessage(error));
      setAskingSignOut(false);
    } finally {
      setLeaving(false);
    }
  };
  const [leaving, setLeaving] = useState(false);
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
      <ConfirmDialog
        testID="sign-out"
        open={askingSignOut}
        onOpenChange={setAskingSignOut}
        title={ts("home.signOut")}
        description={ts(SIGN_OUT.ask)}
        confirmLabel={ts(SIGN_OUT.choices.here.label)}
        instead={{
          label: ts(SIGN_OUT.choices.everywhere.label),
          onPress: () => void leave(true),
        }}
        danger
        loading={leaving}
        onConfirm={() => void leave(false)}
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
