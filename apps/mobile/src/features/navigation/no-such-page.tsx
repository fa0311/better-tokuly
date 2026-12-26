import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { EmptyState } from "#/components/page";
import { BackButton } from "#/components/screen-header";
import { backIntoApp } from "./tabs-under";

/** An address that is no page of Tokuly, as the web's: back to where the person was, or to the start. */
export function NoSuchPage() {
  const { t } = useTranslation("common");
  return (
    <SafeAreaView testID="no-such-page" className="flex-1 bg-bg">
      <View className="h-14 flex-row items-center px-1">
        <BackButton />
      </View>
      <View className="flex-1 justify-center pb-14">
        <EmptyState
          emoji="🧭"
          title={t("document.notFound")}
          action={
            <Button
              testID="no-such-page-home"
              center
              onPress={() => {
                if (!backIntoApp("/map")) router.replace("/");
              }}
            >
              {t("document.home")}
            </Button>
          }
        />
      </View>
    </SafeAreaView>
  );
}
