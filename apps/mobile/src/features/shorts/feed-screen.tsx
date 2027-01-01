import { contextOfSearch, type FeedContext, validateShortSearch } from "@tokuly/core/shorts";
import { router } from "expo-router";
import { Bookmark, Clapperboard, Hash, MoreHorizontal } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { IconButton } from "#/components/icon-button";
import { TabPages } from "#/components/tabs";
import { useTheme } from "#/lib/theme";
import { ShortsFeed } from "./feed";
import { FeedStage } from "./feed-stage";
import { ShortHeader } from "./short-header";

const TABS = ["forYou", "following", "friends"] as const;

/**
 * The shorts section: the three swipe feeds, with the creator's own
 * list one tap away, and the saved shorts and popular tags in its menu, as on the web.
 */
export function ShortsTabScreen() {
  const { t } = useTranslation("shorts");
  const { colors } = useTheme();
  const [tab, setTab] = useState<(typeof TABS)[number]>("forYou");
  const [menu, setMenu] = useState(false);
  return (
    <FeedStage bars="none">
      <TabPages values={TABS} value={tab} onChange={setTab}>
        {(page) => <ShortsFeed context={{ kind: page }} underHeader />}
      </TabPages>
      <View pointerEvents="box-none" className="absolute inset-x-0 top-0">
        <View pointerEvents="box-none" className="flex-row items-center justify-between px-3 pt-1">
          <IconButton
            testID="shorts-mine"
            look="glass"
            label={t("bar.mine")}
            icon={<Clapperboard color="white" size={22} />}
            onPress={() => router.push("/shorts/mine")}
          />
          <View className="flex-row gap-4">
            {TABS.map((key) => (
              <Pressable
                key={key}
                testID={`shorts-tab-${key}`}
                accessibilityRole="tab"
                accessibilityState={{ selected: tab === key }}
                onPress={() => setTab(key)}
              >
                <Text
                  className={`text-base font-black ${tab === key ? "text-white" : "text-white/85"}`}
                >
                  {t(`tabs.${key}`)}
                </Text>
                {/* Which one is open: the web's bar under the word. */}
                {tab === key && (
                  <View className="absolute inset-x-1 -bottom-1 h-[3px] rounded-full bg-white" />
                )}
              </Pressable>
            ))}
          </View>
          <IconButton
            testID="shorts-menu"
            look="glass"
            label={t("bar.more")}
            icon={<MoreHorizontal color="white" size={22} />}
            onPress={() => setMenu(true)}
          />
        </View>
      </View>
      <ActionSheet
        visible={menu}
        onClose={() => setMenu(false)}
        actions={[
          {
            key: "saved",
            label: t("bar.saved"),
            icon: <Bookmark size={20} color={colors.ink} />,
            onPress: () => router.push("/shorts/saved"),
          },
          {
            key: "tags",
            label: t("bar.tags"),
            icon: <Hash size={20} color={colors.ink} />,
            onPress: () => router.push("/shorts/tags"),
          },
        ]}
      />
    </FeedStage>
  );
}

/** A short opened from a grid (a hashtag, a sound, a profile) or by its link, in the list it came from. */
export function WatchScreen({ search }: { search: Record<string, string | undefined> }) {
  const context: FeedContext = contextOfSearch(validateShortSearch(search));
  return (
    <FeedStage>
      <ShortHeader context={context} />
      <ShortsFeed
        context={context}
        options={{ sort: Number(search.sort) || undefined }}
        startId={search.start}
      />
    </FeedStage>
  );
}
