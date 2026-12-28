import { useInfiniteQuery } from "@tanstack/react-query";
import { emojiQueries, toCatalogEmoji } from "@tokuly/core/emoji";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { PersonFilter } from "#/components/profile";
import { TabPages, Tabs } from "#/components/tabs";
import { useTabParam } from "#/lib/tab-param";
import { emojiClient } from "./catalog";
import { Catalogue } from "./catalogue";
import { NS } from "./data";
import { Deck } from "./deck";
import { EmojiTiles } from "./tiles";

/**
 * 絵文字: every custom emoji of the server to look through and search, and
 * the person's deck (what pickers and reactions offer first), with the way to
 * sending in new ones. With `?author=<id>` (where the card of a profile
 * leads), the emoji that person made.
 */
export function BrowseScreen() {
  const { author } = useLocalSearchParams<{ author?: string }>();
  return author ? <AuthorEmoji userId={author} /> : <CatalogAndDeck />;
}

/** The emoji one person made, newest first, under who they are. */
function AuthorEmoji({ userId }: { userId: string }) {
  const { t } = useTranslation(NS);
  const made = useInfiniteQuery(emojiQueries.author(emojiClient, userId));
  const sections = useMemo(() => {
    const emojis = made.data?.pages.flatMap((page) => page.emojis).map(toCatalogEmoji) ?? [];
    return emojis.length > 0 ? [{ key: "made", emojis }] : [];
  }, [made.data]);
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="emoji-browse">
      <PersonFilter
        userId={userId}
        title={(name) => t("browse.byAuthor", { name })}
        clearLabel={t("browse.clearAuthor")}
        onClear={() => router.setParams({ author: undefined })}
      />
      {notRead(made) ? (
        <NotRead query={made} />
      ) : (
        <EmojiTiles
          testID="emoji-made"
          sections={sections}
          refresh={() => made.refetch()}
          onEnd={() => loadMore(made)}
          empty={<EmptyState emoji="🎨" title={t("browse.authorEmpty")} />}
          footer={<LoadMore query={made} />}
        />
      )}
    </SafeAreaView>
  );
}

const TABS = ["all", "deck"] as const;

function CatalogAndDeck() {
  const { t } = useTranslation(NS);
  const { t: tm } = useTranslation("mobile");
  const [tab, setTab] = useTabParam(TABS, "all");
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="emoji-browse">
      <View className="px-4 pt-3 pb-3">
        <Tabs
          testID="emoji-tab"
          value={tab}
          onChange={setTab}
          items={[
            { value: "all", label: tm("emoji.pick") },
            { value: "deck", label: t("deck.title") },
          ]}
        />
      </View>
      <TabPages values={TABS} value={tab} onChange={setTab}>
        {(page) => (page === "all" ? <Catalogue /> : <Deck />)}
      </TabPages>
    </SafeAreaView>
  );
}
