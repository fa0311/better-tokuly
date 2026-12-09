import { parentLabel, SUB_PAGES } from "@tokuly/core/navigation";
import { parseNewsParams } from "@tokuly/core/news";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { SafeAreaView } from "react-native-safe-area-context";
import { BrowseLiveScreen } from "#/features/live/browse-screen";
import { SectionPills } from "#/features/navigation/section-switcher";
import { NewsScreen } from "#/features/news/news-screen";
import { ShortsTabScreen } from "#/features/shorts/feed-screen";
import { FeedsScreen } from "#/features/video/feeds-screen";
import { CreateMediaMenu } from "./create-media-menu";

type Section = "video" | "shorts" | "live" | "news";

const NEWS = parseNewsParams({});

/**
 * みる: its sub-pages of `@tokuly/core/navigation` (動画, ショート, ライブ, ニュース) switched in
 * place, under one row of pills as on the web. It opens on the shorts feed.
 */
export function WatchTabScreen() {
  const { t } = useTranslation();
  const [section, setSection] = useState<Section>("shorts");
  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top", "left", "right"]}>
      <CreateMediaMenu />
      <SectionPills
        label={t("common:nav.sections", { name: t(parentLabel("watch")) })}
        testID="section-switcher-watch"
        items={(SUB_PAGES.watch ?? []).map((page) => ({ id: page.id, label: t(page.label) }))}
        value={section}
        onChange={(id) => setSection(id as Section)}
      />
      {section === "video" && <FeedsScreen inWatchTab />}
      {section === "shorts" && <ShortsTabScreen />}
      {section === "live" && <BrowseLiveScreen inWatchTab />}
      {section === "news" && <NewsScreen params={NEWS} />}
    </SafeAreaView>
  );
}
