import { useQuery } from "@tanstack/react-query";
import { identity, social } from "@tokuly/api";
import { friendQueries } from "@tokuly/core/friends";
import { newsQueries } from "@tokuly/core/news";
import { formatCount } from "@tokuly/core/video";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { FillsDown, useHeld } from "#/components/held";
import { UserFace, UserName, useHandleOf } from "#/components/identity";
import { friendClient } from "#/features/friends/data";
import { FriendButton } from "#/features/friends/relation";
import { ArticleRow } from "#/features/news/article-row";
import { newsClient } from "#/features/news/data";
import { useTrendingHashtags } from "#/features/notes/data";
import { useStoreHome } from "#/features/stamps/data";
import { PackShelf } from "#/features/stamps/parts";
import { sticker, useTheme } from "#/lib/theme";
import { Pill } from "./pill";

/** People offered at once, and articles: a taste of each, with the way to all of them. */
const PEOPLE = 8;
const ARTICLES = 4;

/**
 * Under the recent searches and the trends, as on the web: hot tags, people one may know, fresh
 * news and popular stamps. A block that has nothing to show, or could not be read, is not there.
 */
export function Explore() {
  return (
    <View testID="search-explore" className="gap-7 pt-6">
      <FillsDown className="gap-7">
        <HotTags />
        <PeopleYouMayKnow />
        <FreshNews />
        <PopularStamps />
      </FillsDown>
    </View>
  );
}

/** A block whose content runs to the screen's edges: its heading stands in from them. */
function Shelf({
  title,
  more,
  children,
}: {
  title: string;
  /** The way to all of it. */
  more?: { testID: string; label: string; open(): void };
  children: ReactNode;
}) {
  return (
    <View className="gap-2">
      <View className="px-4">
        <Heading
          action={
            more && (
              <Pressable
                testID={more.testID}
                accessibilityRole="link"
                hitSlop={12}
                onPress={more.open}
              >
                <Text className="text-sm font-black text-brand">{more.label}</Text>
              </Pressable>
            )
          }
        >
          {title}
        </Heading>
      </View>
      {children}
    </View>
  );
}

function HotTags() {
  const { t, i18n } = useTranslation("search");
  const trending = useTrendingHashtags();
  useHeld(trending);
  const tags = trending.data ?? [];
  if (tags.length === 0) return null;
  return (
    <Shelf title={t("explore.hashtags")}>
      <View className="flex-row flex-wrap gap-2 px-4">
        {tags.map(({ hashtag }) => (
          <Pill
            key={hashtag.tag}
            testID={`explore-tag-${hashtag.tag}`}
            label={`#${hashtag.tag}`}
            detail={formatCount(i18n.language, hashtag.noteCount)}
            onPress={() =>
              router.push({ pathname: "/notes/tag/[tag]", params: { tag: hashtag.tag } })
            }
          />
        ))}
      </View>
    </Shelf>
  );
}

function PeopleYouMayKnow() {
  const { t } = useTranslation("search");
  const suggestions = useQuery(friendQueries.suggestions(friendClient));
  useHeld(suggestions);
  const found = suggestions.data?.suggestions ?? [];
  const people = found.filter(({ user }) => user && !user.deleted).slice(0, PEOPLE);
  if (people.length === 0) return null;
  return (
    <Shelf
      title={t("explore.people")}
      more={{
        testID: "explore-people-more",
        label: t("explore.more"),
        open: () => router.push("/add-friend"),
      }}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-3 px-4 pt-1 pb-2"
      >
        {people.map((suggestion) => (
          <PersonCard key={suggestion.user?.id} suggestion={suggestion} />
        ))}
      </ScrollView>
    </Shelf>
  );
}

function PersonCard({
  suggestion: { user, mutualFriendCount },
}: {
  suggestion: social.Suggestion;
}) {
  const { t } = useTranslation("search");
  const { colors } = useTheme();
  const handleOf = useHandleOf();
  if (!user) return null;
  return (
    <View
      testID={`explore-person-${user.handle}`}
      className="w-40 items-center gap-2 rounded-card bg-surface p-3"
      style={sticker(colors, "sm")}
    >
      <UserFace user={user} size="lg" outlined />
      <UserName user={user} />
      <Text numberOfLines={1} className="text-xs text-ink-soft">
        {mutualFriendCount > 0
          ? t("explore.mutual", { count: mutualFriendCount })
          : handleOf({ user })}
      </Text>
      <FriendButton
        user={user}
        relationship={identity.Relationship.NONE}
        source={social.FriendSource.SUGGESTION}
        size="sm"
        block
      />
    </View>
  );
}

function FreshNews() {
  const { t } = useTranslation("news");
  const latest = useQuery(newsQueries.fresh(newsClient, ARTICLES));
  useHeld(latest);
  const articles = latest.data?.articles ?? [];
  if (articles.length === 0) return null;
  return (
    <Shelf
      title={t("fresh.title")}
      more={{
        testID: "explore-news-more",
        label: t("fresh.more"),
        open: () => router.push("/news"),
      }}
    >
      <View className="gap-3 px-4">
        {articles.map((article) => (
          <ArticleRow key={article.id} article={article} />
        ))}
      </View>
    </Shelf>
  );
}

function PopularStamps() {
  const { t } = useTranslation("search");
  return (
    <PackShelf
      title={t("explore.packs")}
      packs={useStoreHome().data?.popular ?? []}
      onMore={() => router.push("/stamps")}
    />
  );
}
