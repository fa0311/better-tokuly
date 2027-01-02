import { ownName, shownName } from "@tokuly/core/hosts";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Button } from "#/components/button";
import { EmptyState } from "#/components/page";
import { SafeAreaView } from "#/components/safe-area";
import { BackButton } from "#/components/screen-header";
import { ServerScreen } from "#/features/session/server-screen";
import { SERVER_URL } from "#/lib/config";

/**
 * An invite to a room of another Tokuly server than the app is on: whose it is, and a button that
 * opens its landing page there. Its room and its accounts are that server's, so the app can also
 * move there (`ServerScreen`), where the link opens as any of its own.
 */
export function ElsewhereScreen({ url }: { url: string }) {
  const { t } = useTranslation("invites");
  const [moving, setMoving] = useState(!SERVER_URL);
  const { host, origin } = new URL(url);
  const stay = () => (SERVER_URL ? setMoving(false) : router.replace("/"));
  return (
    <SafeAreaView testID="invitation-elsewhere" className="flex-1 bg-bg">
      <View className="h-14 flex-row items-center px-1">
        <BackButton fallback="/" onPress={moving ? stay : undefined} />
      </View>
      {moving ? (
        <ServerScreen address={origin} onBack={stay} />
      ) : (
        <View className="flex-1 justify-center pb-14">
          <EmptyState
            emoji="💌"
            title={t("elsewhere.title", { host: shownName(host) })}
            body={t("elsewhere.body", { host: ownName(new URL(SERVER_URL).host) })}
            action={
              <View className="gap-3">
                <Button
                  center
                  testID="elsewhere-open"
                  size="lg"
                  onPress={() => void WebBrowser.openBrowserAsync(url)}
                >
                  {t("elsewhere.open")}
                </Button>
                <Button
                  center
                  testID="elsewhere-move"
                  variant="ghost"
                  onPress={() => setMoving(true)}
                >
                  {t("elsewhere.move")}
                </Button>
              </View>
            }
          />
        </View>
      )}
    </SafeAreaView>
  );
}
