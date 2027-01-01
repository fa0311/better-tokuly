import { ownName } from "@tokuly/core/hosts";
import { Link } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { LogoMark } from "#/components/logo";
import { Section } from "#/components/page";
import { SafeAreaView } from "#/components/safe-area";
import { useFootBar } from "#/components/stands-on-top";
import { SERVER_URL } from "#/lib/config";
import { AccountList } from "./account-list";
import { useDeviceAccounts } from "./device-accounts";

/**
 * The first screen without an active account: what Tokuly is, a way in, and
 * the accounts still parked on this device (continue as one of them).
 */
export function WelcomeScreen() {
  const { t } = useTranslation("auth");
  const { t: tm } = useTranslation("mobile");
  const { t: tc } = useTranslation("common");
  // Unread is quiet: the ways in are whole without the accounts kept on this device.
  const { data } = useDeviceAccounts();
  const footBar = useFootBar();
  const parked = data?.accounts ?? [];
  return (
    <SafeAreaView className="flex-1 bg-bg" testID="welcome-screen">
      <View className="flex-1 justify-center gap-3 px-6">
        <LogoMark size={88} />
        <Text className="text-5xl font-black tracking-tight text-ink">{tc("appName")}</Text>
        {/* Drawn by hand: what the app is, under its name, in its colour. */}
        <Text className="text-2xl font-black text-brand">{t("landing.headline")}</Text>
        <Text className="text-base text-ink-soft">{t("landing.lead")}</Text>
      </View>
      <View className="gap-4 px-6 pb-8" onLayout={footBar}>
        {parked.length > 0 && (
          <Section title={tm("accounts.continueTitle")}>
            <AccountList accounts={parked} />
          </Section>
        )}
        <Link href="/sign-up" asChild>
          <Button testID="welcome-sign-up" size="lg" block>
            {tm("welcome.signUp")}
          </Button>
        </Link>
        <Link href="/sign-in" asChild>
          <Button testID="welcome-sign-in" size="lg" variant="secondary" block>
            {tm("welcome.signIn")}
          </Button>
        </Link>
        {SERVER_URL ? (
          <Link href="/server" asChild>
            <Button testID="welcome-server" variant="ghost" block>
              {tm("server.change", { host: ownName(new URL(SERVER_URL).host) })}
            </Button>
          </Link>
        ) : null}
      </View>
    </SafeAreaView>
  );
}
