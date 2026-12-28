import {
  type BrowseSearch,
  PRICE_VALUE,
  PRICES,
  type Price,
  SECTION_VALUE,
  SECTIONS,
  type Section,
} from "@tokuly/core/stamps";
import { router } from "expo-router";
import { BadgeCheck, ChevronRight, LibraryBig, Palette } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FlatList, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDebounce } from "use-debounce";
import { ChoiceChips, FilterChip } from "#/components/choice-chips";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { SearchField } from "#/components/search-field";
import { useTheme } from "#/lib/theme";
import { NS, useShelf, useStoreHome, useStoreTags } from "./data";
import { PackRow, Shelf } from "./parts";

/**
 * The stamp store: the team's picks, the ranking, what is new and what Tokuly
 * made, each with a way to all of it, the most used tags, and a search over every
 * published pack. A pack opens its page, where a free one is added in a tap;
 * the studio makes one. `search` opens it on a search, a shelf, a tag or a price
 * (the web's `/stamps/browse?…`).
 */
export function StoreScreen({ search = {} }: { search?: BrowseSearch }) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const [text, setText] = useState(search.q ?? "");
  const [tag, setTag] = useState(search.tag ?? "");
  const [section, setSection] = useState(search.section ?? "popular");
  const [price, setPrice] = useState<Price>(search.price ?? "all");
  // The request follows the typing a moment later.
  const [query] = useDebounce(text.trim(), 300);

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="stamp-store">
      <View className="flex-row items-center gap-2 px-4 pt-3 pb-2">
        <View className="flex-1">
          <SearchField
            testID="stamp-search"
            value={text}
            onChange={setText}
            placeholder={t("search.placeholder")}
          />
        </View>
        <Pressable
          testID="stamp-library"
          accessibilityRole="button"
          accessibilityLabel={t("library.title")}
          onPress={() => router.push("/stamps/library")}
          className="h-11 w-11 items-center justify-center rounded-full bg-surface"
        >
          <LibraryBig size={20} color={colors.ink} />
        </Pressable>
        <Pressable
          testID="stamp-studio"
          accessibilityRole="button"
          accessibilityLabel={t("shortcuts.studio")}
          accessibilityHint={t("shortcuts.studioHint")}
          onPress={() => router.push("/stamps/studio")}
          className="h-11 w-11 items-center justify-center rounded-full bg-surface"
        >
          <Palette size={20} color={colors.ink} />
        </Pressable>
      </View>
      {query || Object.values(search).some(Boolean) ? (
        <Results
          query={query}
          section={section}
          onSection={setSection}
          price={price}
          onPrice={setPrice}
          tag={query ? "" : tag}
          onTag={setTag}
        />
      ) : (
        <Home />
      )}
    </SafeAreaView>
  );
}

/** Everything of one shelf or tag, on a page of its own: back returns to the store. */
const openShelf = (section: Section) => router.push({ pathname: "/stamps", params: { section } });
const openTag = (tag: string) => router.push({ pathname: "/stamps", params: { tag } });

function Home() {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const home = useStoreHome();
  if (notRead(home)) return <NotRead query={home} />;
  if (!home.data) return <EmptyState emoji="😵" title={t("store.error")} />;
  const { featured, popular, newest, tags } = home.data;
  if (featured.length + popular.length + newest.length === 0)
    return <EmptyState emoji="🧸" title={t("store.empty")} body={t("store.emptyBody")} />;
  return (
    <ScrollView contentContainerClassName="gap-6 pt-2 pb-12">
      <Shelf title={t("store.featured")} packs={featured} onMore={() => openShelf("featured")} />
      <Shelf
        title={t("store.popular")}
        packs={popular}
        ranked
        onMore={() => openShelf("popular")}
      />
      <Shelf title={t("store.new")} packs={newest} onMore={() => openShelf("new")} />
      <Pressable
        testID="stamps-official"
        accessibilityRole="link"
        onPress={() => openShelf("official")}
        className="mx-4 flex-row items-center gap-3 rounded-2xl bg-surface p-4 active:bg-surface-2"
      >
        <BadgeCheck size={24} color={colors.brand} />
        <View className="min-w-0 flex-1">
          <Text className="font-black text-ink">{t("store.official")}</Text>
          <Text className="text-xs text-ink-soft">{t("store.officialHint")}</Text>
        </View>
        <ChevronRight size={20} color={colors["ink-faint"]} />
      </Pressable>
      {tags.length > 0 && (
        <View className="gap-2 px-4">
          <Text className="text-lg font-black text-ink">{t("browse.tags")}</Text>
          <View className="flex-row flex-wrap gap-2">
            {tags.map((item) => (
              <TagChip key={item.tag} tag={item.tag} onPress={() => openTag(item.tag)} />
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

function TagChip({ tag, onPress }: { tag: string; onPress(): void }) {
  return (
    <Pressable
      testID={`stamp-tag-${tag}`}
      accessibilityRole="button"
      onPress={onPress}
      hitSlop={6}
      className="rounded-full bg-surface px-3 py-1.5"
    >
      <Text className="font-bold text-brand-strong">#{tag}</Text>
    </Pressable>
  );
}

/** What a search found, or a shelf with its filters: which shelf, the price and one tag. */
function Results({
  query,
  section,
  onSection,
  price,
  onPrice,
  tag,
  onTag,
}: {
  query: string;
  section: Section;
  onSection(section: Section): void;
  price: Price;
  onPrice(price: Price): void;
  tag: string;
  onTag(tag: string): void;
}) {
  const { t } = useTranslation(NS);
  const shelf = useShelf({
    section: SECTION_VALUE[section],
    tag,
    price: PRICE_VALUE[price],
    query: query || undefined,
  });
  // Tags to narrow a shelf by, offered until one is chosen.
  const tags = useStoreTags(!query && !tag).data?.tags ?? [];
  const packs = shelf.data?.pages.flatMap((page) => page.packs) ?? [];
  return (
    <FlatList
      testID="stamp-results"
      data={packs}
      keyExtractor={(pack) => pack.id}
      onEndReached={() => loadMore(shelf)}
      ListHeaderComponent={
        <View className="gap-3 px-4 pt-1 pb-3">
          {!query && (
            <ChoiceChips
              testID="stamps-section"
              label={t("browse.sectionLabel")}
              value={section}
              onChange={onSection}
              options={SECTIONS.map((value) => ({ value, label: t(`browse.sections.${value}`) }))}
            />
          )}
          <ChoiceChips
            testID="stamps-price"
            label={t("browse.priceLabel")}
            value={price}
            onChange={onPrice}
            options={PRICES.map((value) => ({ value, label: t(`browse.prices.${value}`) }))}
          />
          {tag !== "" && (
            <View className="self-start">
              <FilterChip
                testID="stamps-clear-tag"
                active
                label={`#${tag} ✕`}
                accessibilityLabel={t("browse.clearTag", { tag })}
                onPress={() => onTag("")}
              />
            </View>
          )}
          {!query && !tag && tags.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              accessibilityLabel={t("browse.tags")}
              className="-mx-4 grow-0"
              contentContainerClassName="gap-2 px-4"
            >
              {tags.map((item) => (
                <FilterChip
                  key={item.tag}
                  testID={`stamp-tag-${item.tag}`}
                  active={false}
                  label={`#${item.tag}`}
                  onPress={() => onTag(item.tag)}
                />
              ))}
            </ScrollView>
          )}
        </View>
      }
      ListEmptyComponent={
        notRead(shelf) ? (
          <NotRead query={shelf} />
        ) : (
          <EmptyState
            emoji="🔍"
            title={query ? t("browse.noResults", { query }) : t("browse.empty")}
            body={query ? t("browse.noResultsBody") : undefined}
          />
        )
      }
      ListFooterComponent={<LoadMore query={shelf} />}
      renderItem={({ item }) => <PackRow pack={item} />}
    />
  );
}
