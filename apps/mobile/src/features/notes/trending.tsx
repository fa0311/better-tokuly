import { router } from "expo-router";
import { TrendingUp } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { HeldBack, HeldScope, useHeld } from "#/components/held";
import { ListSkeleton } from "#/components/page";
import { ScrollView } from "#/components/scroll-view";
import { useTheme } from "#/lib/theme";
import { useTrendingHashtags, useTrendingNotes } from "./data";
import { Timeline, type TimelineProps } from "./timeline";

/**
 * Everyone's notes with what people talk about right now above them, as on the web's phone layout:
 * the hashtags in a row that scrolls sideways, then the notes getting attention. Each is absent
 * when there is nothing; the notes wait for both answers, so neither comes in later and moves
 * them.
 */
export function EveryonesTimeline(props: Pick<TimelineProps, "empty" | "testID" | "ref">) {
  return (
    <HeldScope>
      <HeldBack className="flex-1" placeholder={<ListSkeleton />}>
        <TrendsAndNotes {...props} />
      </HeldBack>
    </HeldScope>
  );
}

function TrendsAndNotes(props: Pick<TimelineProps, "empty" | "testID" | "ref">) {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  const hashtags = useTrendingHashtags();
  const trending = useTrendingNotes();
  useHeld(hashtags);
  useHeld(trending);
  return (
    <Timeline
      {...props}
      source={{ kind: "global" }}
      leading={trending.data}
      alsoRefresh={() => Promise.all([hashtags.refetch(), trending.refetch()])}
      header={
        <View>
          {hashtags.data && hashtags.data.length > 0 && (
            <View className="flex-row items-center pb-1" testID="trending-hashtags">
              <View className="flex-row items-center gap-1 pl-4">
                <TrendingUp size={16} color={colors.coral} />
                <Text className="text-xs font-black text-coral">{t("trending.short")}</Text>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                accessibilityLabel={t("trending.title")}
                contentContainerClassName="gap-1.5 px-2 py-1"
              >
                {hashtags.data.map(({ hashtag }) => (
                  <Pressable
                    key={hashtag.tag}
                    testID={`trending-${hashtag.tag}`}
                    accessibilityRole="link"
                    onPress={() => router.push(`/notes/tag/${encodeURIComponent(hashtag.tag)}`)}
                    className="h-11 justify-center rounded-full border-2 border-line bg-surface px-3 active:bg-surface-2"
                  >
                    <Text className="text-sm font-black text-ink">#{hashtag.tag}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          )}
          {trending.data && trending.data.length > 0 && (
            <View className="flex-row items-center gap-2 px-4 pt-1 pb-2">
              <TrendingUp size={16} color={colors.coral} />
              <Heading level={4}>{t("trending.notes")}</Heading>
            </View>
          )}
        </View>
      }
    />
  );
}
