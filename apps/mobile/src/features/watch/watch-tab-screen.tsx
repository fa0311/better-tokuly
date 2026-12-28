import { parentLabel, SUB_PAGES } from "@tokuly/core/navigation";
import { useLocalSearchParams, useNavigation } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { OfflineLine } from "#/components/offline-note";
import { BrowseLiveScreen } from "#/features/live/browse-screen";
import { SectionRail } from "#/features/navigation/section-switcher";
import { NewsScreen, useNewsParams } from "#/features/news/news-screen";
import { ShortsTabScreen } from "#/features/shorts/feed-screen";
import { FeedsScreen } from "#/features/video/feeds-screen";
import { Column } from "#/lib/layout";

/**
 * みる: its sub-pages of `@tokuly/core/navigation` (動画, ショート, ライブ, ニュース) switched in
 * place, under one row of names as on the web. It opens on the first, as there, and stays where it
 * was left; a link to another names it (`/shorts?section=shorts`).
 */
export function WatchTabScreen() {
  const { t } = useTranslation();
  const pages = SUB_PAGES.watch ?? [];
  const { section: asked } = useLocalSearchParams<{ section?: string }>();
  const { id: section } = pages.find((page) => page.id === asked) ?? pages[0] ?? { id: "video" };
  const navigation = useNavigation();
  const news = useNewsParams();
  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top", "left", "right"]}>
      {/* Its line is kept, so that the page stays where it is when the network goes. */}
      <View className="h-5 justify-end px-4">
        <OfflineLine />
      </View>
      <SectionRail
        label={t("common:nav.sections", { name: t(parentLabel("watch")) })}
        testID="section-switcher-watch"
        items={pages.map((page) => ({ id: page.id, label: t(page.label) }))}
        value={section}
        onChange={(id) => navigation.setParams({ section: id } as never)}
      />
      {section === "shorts" ? (
        <ShortsTabScreen />
      ) : (
        <Column width="wide">
          {section === "video" && <FeedsScreen inWatchTab />}
          {section === "live" && <BrowseLiveScreen inWatchTab />}
          {section === "news" && <NewsScreen params={news} inWatchTab />}
        </Column>
      )}
    </SafeAreaView>
  );
}
