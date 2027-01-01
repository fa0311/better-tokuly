import { REFUSED } from "@tokuly/core/actions";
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
import { profileHref, UserFace, UserHandle, UserName, useIdentity } from "#/components/identity";
import { Page, Row, Section } from "#/components/page";
import { toast } from "#/components/toast";
import { signOut } from "#/features/session/session";
import { useMe } from "#/features/session/store";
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

/** One's own card on top, with the way to the profile said in it, as on the web. */
function IdentityCard() {
  const { t } = useTranslation("settings");
  const me = useMe();
  const self = useIdentity({ user: me?.user });
  if (!me?.user) return null;
  return (
    <Row
      card
      testID="settings-identity"
      leading={<UserFace user={me.user} size="lg" outlined link={false} />}
      title={<UserName user={me.user} link={false} />}
      below={
        <>
          <UserHandle user={me.user} className="font-bold text-ink-soft" />
          <Text className="text-xs font-bold text-brand">{t("home.viewProfile")}</Text>
        </>
      }
      link={profileHref(self)}
    />
  );
}

/**
 * The settings: one's own card, then the eight groups of `@tokuly/core/navigation`, as on the web. Then signing out
 * (only here) and the version.
 */
export function SettingsScreen() {
  const { t } = useTranslation("mobile");
  const { t: ts } = useTranslation("settings");
  const { colors } = useTheme();
  // Offline, the other devices are signed out later: the person is told, not left to assume.
  const leave = async (everywhere: boolean) => {
    try {
      const { everywherePending } = await signOut(everywhere);
      if (everywherePending) say(SETTINGS_ANSWERS, "data.signOut.everywherePending");
    } catch (error) {
      // The phone refused to write its storage: still signed in, and told so.
      toast.error(errorMessage(error));
      return REFUSED;
    }
  };
  const [askingSignOut, setAskingSignOut] = useState(false);
  const confirmSignOut = () => setAskingSignOut(true);
  return (
    <Page testID="settings-screen">
      <IdentityCard />
      <Section>
        {SETTINGS_GROUPS.map((group) => (
          <GroupRow key={group.id} group={group} />
        ))}
      </Section>
      <Section>
        <Row
          testID="settings-sign-out"
          leading={<LogOut size={20} color={colors["word-danger"]} />}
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
          send: () => leave(true),
        }}
        danger
        send={() => leave(false)}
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
