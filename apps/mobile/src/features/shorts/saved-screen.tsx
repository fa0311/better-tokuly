import type { FeedContext } from "@tokuly/core/shorts";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Button } from "#/components/button";
import { loadMore } from "#/components/load-more";
import { EmptyState, Spinner } from "#/components/page";
import { TabPages, Tabs } from "#/components/tabs";
import { useShortList } from "./data";
import { ShortGrid, watch } from "./grid";

const TABS = ["saved", "liked"] as const;
type SavedTab = (typeof TABS)[number];

/** The viewer's private saved and liked shorts, each opened in its own swipe list, as on the web. */
export function SavedShortsScreen() {
  const { t } = useTranslation("shorts");
  const [tab, setTab] = useState<SavedTab>("saved");
  return (
    <View className="flex-1 bg-bg" testID="shorts-saved-screen">
      <View className="px-4 pt-3 pb-2">
        <Tabs
          testID="shorts-saved-tab"
          items={TABS.map((key) => ({ value: key, label: t(`saved.tabs.${key}`) }))}
          value={tab}
          onChange={setTab}
        />
      </View>
      <TabPages values={TABS} value={tab} onChange={setTab}>
        {(page) => <SavedList kind={page} />}
      </TabPages>
    </View>
  );
}

function SavedList({ kind }: { kind: SavedTab }) {
  const { t } = useTranslation("shorts");
  const context: FeedContext = { kind };
  const list = useShortList(context);
  if (list.isPending) return <Spinner />;
  if (list.isLoadingError)
    return (
      <EmptyState
        emoji="😵"
        title={t("feed.gone")}
        body={t("feed.goneBody")}
        action={
          <Button size="sm" variant="secondary" onPress={() => void list.refetch()}>
            {t("feed.retry")}
          </Button>
        }
      />
    );
  const items = list.data.pages.flatMap((page) => page.entries.map((entry) => entry.short));
  return (
    <ShortGrid
      shorts={items}
      onPress={(short) => watch(context, short)}
      onEnd={() => loadMore(list)}
      empty={
        <EmptyState
          emoji={kind === "saved" ? "🔖" : "💜"}
          title={t(kind === "saved" ? "saved.empty" : "saved.emptyLiked")}
          body={t(kind === "saved" ? "saved.emptyBody" : "saved.emptyLikedBody")}
        />
      }
    />
  );
}
