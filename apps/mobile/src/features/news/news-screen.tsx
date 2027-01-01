import { useInfiniteQuery } from "@tanstack/react-query";
import {
  listShape,
  type NewsParams,
  newsQueries,
  parseNewsParams,
  sourceLanguages,
  tagChips,
} from "@tokuly/core/news";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { Heart, Megaphone, Rss, SlidersHorizontal, X } from "lucide-react-native";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { CARD, EDGE, useCards } from "#/components/cards";
import { ChoiceChips, FilterChip } from "#/components/choice-chips";
import { HeldBack, HeldScope, useHeld } from "#/components/held";
import { FlashList } from "#/components/list";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { ScrollView } from "#/components/scroll-view";
import { Nothing } from "#/features/create/nothing";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { useTheme } from "#/lib/theme";
import { ArticleRow } from "./article-row";
import { NS, newsClient, useNewsSources, useNewsTags } from "./data";
import { SourceIcon } from "./parts";

const PAGE_SIZE = 20;

/**
 * The list's filters, read from the route that shows it (`/news`, or the みる tab with ニュース
 * picked): the filters are the route's parameters there too, so `setFilters` changes them.
 */
export function useNewsParams(): NewsParams {
  const { order, tag, source, lang } = useLocalSearchParams<{
    order?: string;
    tag?: string;
    source?: string;
    lang?: string;
  }>();
  return useMemo(() => parseNewsParams({ order, tag, source, lang }), [order, tag, source, lang]);
}

/** Changes the list's filters in the route (`undefined` lifts one). */
const setFilters = (change: Partial<Record<keyof NewsParams, string | undefined>>) =>
  router.setParams(change);

/**
 * `/news`: articles ranked for the reader (or newest first), with tags as
 * filter chips. The order and the filters are the route's parameters, as on
 * the web, so a link to a filtered list opens it here.
 */
export function NewsScreen({
  params,
  inWatchTab = false,
}: {
  params: NewsParams;
  /** In the みる tab, which has no header of its own: the ways out sit above the list. */
  inWatchTab?: boolean;
}) {
  const { t } = useTranslation(NS);
  const list = useInfiniteQuery(newsQueries.list(newsClient, params, PAGE_SIZE));
  const tags = useNewsTags();
  const cards = useCards(320);
  const articles = list.data?.pages.flatMap((page) => page.articles) ?? [];
  const { filtered, narrowed, recommended } = listShape(params, list.data?.pages[0]);

  return (
    <View className="flex-1 bg-bg" testID="news">
      <Header inWatchTab={inWatchTab} />
      <HeldScope>
        <FlashList
          {...cards.list}
          data={articles}
          keyExtractor={(article) => article.id}
          renderItem={({ item }) => (
            <HeldBack className={`pb-3 ${CARD}`}>
              <ArticleRow article={item} />
            </HeldBack>
          )}
          ListHeaderComponent={
            <Filters params={params} recommended={recommended} filtered={filtered} />
          }
          ListEmptyComponent={
            <HeldBack>
              {notRead(list) ? (
                <NotRead query={list} namespace={NS} testID="news" />
              ) : narrowed ? (
                <EmptyState
                  emoji="🗞️"
                  title={t("empty.filteredTitle")}
                  body={t("empty.filteredBody")}
                  action={
                    <Button
                      testID="news-clear-filters"
                      onPress={() =>
                        setFilters({ tag: undefined, source: undefined, lang: undefined })
                      }
                    >
                      {t("empty.clear")}
                    </Button>
                  }
                />
              ) : (
                <Nothing of="news" />
              )}
            </HeldBack>
          }
          ListFooterComponent={<LoadMore query={list} />}
          onEndReached={() => loadMore(list)}
          onEndReachedThreshold={0.5}
          refreshControl={
            <PullRefreshControl refresh={() => Promise.all([list.refetch(), tags.refetch()])} />
          }
        />
      </HeldScope>
    </View>
  );
}

/**
 * The ways out of the list: in the screen's header, or above the list in the みる tab, which has
 * no header of its own.
 */
function Header({ inWatchTab }: { inWatchTab: boolean }) {
  // The same options from one render to the next: new ones are set on the navigator each time.
  const options = useMemo(() => ({ headerRight: () => <WaysOut /> }), []);
  if (inWatchTab) {
    return (
      <View className="items-end px-2">
        <WaysOut />
      </View>
    );
  }
  return <Stack.Screen options={options} />;
}

const WAYS_OUT = [
  { id: "announcements", label: "header.announcements", Icon: Megaphone, href: "/announcements" },
  { id: "interests", label: "header.interests", Icon: SlidersHorizontal, href: "/news/interests" },
  { id: "sources", label: "header.sources", Icon: Rss, href: "/news/sources" },
] as const;

/** The announcements, the reader's interests and the sources. */
function WaysOut() {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  return (
    <View className="flex-row items-center">
      {WAYS_OUT.map(({ id, label, Icon, href }) => (
        <Pressable
          key={id}
          testID={`news-${id}`}
          accessibilityRole="button"
          accessibilityLabel={t(label)}
          onPress={() => router.push(href)}
          className="p-2"
        >
          <Icon size={22} color={colors.ink} />
        </Pressable>
      ))}
    </View>
  );
}

/** The order, the active source and language, and the tag chips. */
function Filters({
  params,
  recommended,
  filtered,
}: {
  params: NewsParams;
  recommended: boolean;
  filtered: boolean;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const tags = useNewsTags();
  const sources = useNewsSources();
  const source = params.source
    ? sources.data?.sources.find((candidate) => candidate.id === params.source)
    : undefined;
  // The tag the page was opened with comes first; one chosen from the chips stays where it was pressed.
  const [first, setFirst] = useState(params.tag);
  const chips = tagChips(first, tags.data);
  if (params.tag && params.tag !== first && !chips.some(({ tag }) => tag === params.tag))
    setFirst(params.tag);
  // Whether there are tags to narrow by, and languages, moves the whole list.
  useHeld({ isLoading: tags.isLoading || sources.isLoading });
  const languages = sourceLanguages(sources.data?.sources);

  return (
    <View className={`gap-3 px-4 pt-3 pb-4 ${EDGE}`}>
      <View className="flex-row flex-wrap items-center gap-2">
        <ChoiceChips
          wrap
          label={t("common:choose.order")}
          testID="news-order"
          options={[
            { value: "recommended", label: t("order.recommended") },
            { value: "latest", label: t("order.latest") },
          ]}
          value={recommended ? "recommended" : "latest"}
          // Choosing an order starts over from the whole list: filtered lists only come newest first.
          onChange={(order) =>
            setFilters(
              order === "latest"
                ? { order: "latest" }
                : { order: undefined, tag: undefined, source: undefined },
            )
          }
        />
        {source && (
          <View
            testID="news-source-filter"
            className="h-11 flex-row items-center gap-1.5 rounded-full border-2 border-ink bg-brand pr-1 pl-4"
          >
            <SourceIcon source={source} />
            <Text numberOfLines={1} className="max-w-40 text-sm font-bold text-on-brand">
              {source.name}
            </Text>
            <Pressable
              testID="news-source-clear"
              accessibilityRole="button"
              accessibilityLabel={t("filters.clearSource")}
              hitSlop={6}
              onPress={() => setFilters({ source: undefined })}
              className="size-6 items-center justify-center rounded-full"
            >
              <X size={14} color={colors["on-brand"]} />
            </Pressable>
          </View>
        )}
        {languages.length > 1 && (
          <View accessibilityLabel={t("filters.language")} className="flex-row gap-2">
            {languages.map((language) => {
              const active = params.lang === language;
              return (
                <FilterChip
                  key={language}
                  testID={`news-lang-${language}`}
                  active={active}
                  label={language.toUpperCase()}
                  onPress={() => setFilters({ lang: active ? undefined : language })}
                />
              );
            })}
          </View>
        )}
      </View>
      {(tags.isLoadingError || sources.isLoadingError) && (
        <NotRead compact query={[tags, sources]} namespace={NS} />
      )}
      {chips.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          accessibilityLabel={t("filters.tags")}
          className="-mx-4"
          contentContainerClassName="gap-2 px-4"
        >
          {/* Tapping the applied tag lifts it. */}
          <FilterChip
            testID="news-tag-all"
            active={!params.tag}
            label={t("filters.allTags")}
            onPress={() => setFilters({ tag: undefined })}
          />
          {chips.map(({ tag, interest }) => {
            const active = params.tag === tag;
            return (
              <FilterChip
                key={tag}
                testID={`news-chip-${tag}`}
                active={active}
                label={`#${tag}`}
                accessibilityLabel={interest ? `#${tag} ${t("filters.interest")}` : undefined}
                leading={
                  interest && (
                    <Heart
                      size={14}
                      color={active ? colors["on-brand"] : colors["word-pink"]}
                      fill={active ? colors["on-brand"] : colors["word-pink"]}
                    />
                  )
                }
                onPress={() => setFilters({ tag: active ? undefined : tag })}
              />
            );
          })}
        </ScrollView>
      )}
      {/* Under the chips, which stay where they were pressed. */}
      {filtered && !recommended && (
        <Text className="text-xs font-bold text-ink-faint">{t("order.filteredHint")}</Text>
      )}
    </View>
  );
}
