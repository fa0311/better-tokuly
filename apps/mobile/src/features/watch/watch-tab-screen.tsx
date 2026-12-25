import { parentLabel, SUB_PAGES } from "@tokuly/core/navigation";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { OfflineLine } from "#/components/offline-note";
import { BrowseLiveScreen } from "#/features/live/browse-screen";
import { SectionPills } from "#/features/navigation/section-switcher";
import { NewsScreen, useNewsParams } from "#/features/news/news-screen";
import { ShortsTabScreen } from "#/features/shorts/feed-screen";
import { FeedsScreen } from "#/features/video/feeds-screen";
import { Column } from "#/lib/layout";

type Section = "video" | "shorts" | "live" | "news";

/**
 * みる: its sub-pages of `@tokuly/core/navigation` (動画, ショート, ライブ, ニュース) switched in
 * place, under one row of pills as on the web. It opens on the shorts feed.
 */
export function WatchTabScreen() {
  const { t } = useTranslation();
  const [section, setSection] = useState<Section>("shorts");
  const news = useNewsParams();
  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top", "left", "right"]}>
      {/* Its line is kept, so that the page stays where it is when the network goes. */}
      <View className="h-5 justify-end px-4">
        <OfflineLine />
      </View>
      <SectionPills
        label={t("common:nav.sections", { name: t(parentLabel("watch")) })}
        testID="section-switcher-watch"
        items={(SUB_PAGES.watch ?? []).map((page) => ({ id: page.id, label: t(page.label) }))}
        value={section}
        onChange={(id) => setSection(id as Section)}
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
