import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { type CatalogEmoji, emojiQueries, toCatalogEmoji } from "@tokuly/core/emoji";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useDebounce } from "use-debounce";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { SwitchRow } from "#/components/form-rows";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, NotRead, notRead, Section, Spinner } from "#/components/page";
import { SearchField } from "#/components/search-field";
import { emojiClient, syncCatalog, useCatalog } from "./catalog";
import { NS } from "./data";
import { setShowSensitive, useShowSensitive } from "./prefs";
import { type EmojiSection, EmojiTiles } from "./tiles";

const SORTS = ["all", "popular", "new"] as const;
type Sort = (typeof SORTS)[number];

/** Every category; a category's own chip is `c-<name>`, `c-` for the emoji without one. */
const EVERY = "every";

/** Every approved emoji, as the web's catalogue: by category, by popularity, by age, and a search. */
export function Catalogue() {
  const { t } = useTranslation(NS);
  const catalog = useCatalog();
  const showSensitive = useShowSensitive();
  const [typed, setTyped] = useState("");
  const [query] = useDebounce(typed.trim(), 250);
  const [sort, setSort] = useState<Sort>("all");
  const [chosen, setChosen] = useState(EVERY);

  const categories = catalog.categories.map((entry) => ({
    value: `c-${entry.name}`,
    label: `${entry.name} ${entry.emojiCount}`,
  }));
  if (catalog.emojis.some((entry) => !entry.category))
    categories.push({ value: "c-", label: t("browse.uncategorized") });
  // A category that left the catalogue meanwhile no longer narrows anything.
  const shown = categories.some((entry) => entry.value === chosen) ? chosen : EVERY;
  const category = shown === EVERY ? undefined : shown.slice(2);

  const header = (
    <View className="gap-3 px-1 pb-2">
      {!query && (
        <ChoiceChips
          testID="emoji-sort"
          label={t("browse.sortLabel")}
          value={sort}
          onChange={setSort}
          options={SORTS.map((value) => ({ value, label: t(`browse.sort.${value}`) }))}
        />
      )}
      {catalog.categories.length > 0 && (
        <ChoiceChips
          rail
          testID="emoji-category"
          label={t("browse.categories")}
          value={shown}
          onChange={setChosen}
          options={[{ value: EVERY, label: t("browse.allCategories") }, ...categories]}
        />
      )}
      {catalog.status === "ready" && (
        <Text testID="emoji-count" className="text-sm font-bold text-ink-faint">
          {t("browse.count", { count: catalog.emojis.length })}
        </Text>
      )}
    </View>
  );
  const footer = catalog.emojis.some((entry) => entry.sensitive) ? (
    <View className="mt-6">
      <Section>
        <SwitchRow
          testID="emoji-show-sensitive"
          label={t("browse.showSensitive")}
          hint={t("browse.showSensitiveHint")}
          value={showSensitive}
          onChange={setShowSensitive}
        />
      </Section>
    </View>
  ) : undefined;
  const list = { header, footer, category };
  return (
    <View className="flex-1">
      <View className="px-4 pb-3">
        <SearchField
          testID="emoji-search"
          value={typed}
          onChange={setTyped}
          placeholder={t("browse.search")}
        />
      </View>
      {query ? (
        <Found query={query} {...list} />
      ) : sort === "popular" ? (
        <Popular {...list} />
      ) : sort === "new" ? (
        <Newest {...list} />
      ) : (
        <Everything {...list} />
      )}
    </View>
  );
}

interface ListProps {
  header: React.ReactElement;
  footer: React.ReactElement | undefined;
  /** Only this category; the empty string is the emoji without one. */
  category: string | undefined;
}

const inCategory = (category: string | undefined) => (entry: CatalogEmoji) =>
  category === undefined || entry.category === category;

const NO_SECTIONS: EmojiSection[] = [];
const plain = (emojis: CatalogEmoji[] | undefined): EmojiSection[] =>
  emojis?.length ? [{ key: "found", emojis }] : NO_SECTIONS;

/** The whole catalogue from the device's copy: by category when none is chosen. */
function Everything({ header, footer, category }: ListProps) {
  const { t } = useTranslation(NS);
  const catalog = useCatalog();
  const sections = useMemo(() => {
    if (category !== undefined) return plain(catalog.emojis.filter(inCategory(category)));
    const grouped = [...catalog.categories.map((entry) => entry.name), ""]
      .map((name) => ({
        key: `c-${name}`,
        title: name || t("browse.uncategorized"),
        emojis: catalog.emojis.filter(inCategory(name)),
      }))
      .filter((section) => section.emojis.length > 0);
    return grouped.length > 1 ? grouped : plain(catalog.emojis);
  }, [catalog, category, t]);
  return (
    <EmojiTiles
      testID="emoji-all"
      sections={sections}
      refresh={() => syncCatalog()}
      header={header}
      footer={footer}
      empty={
        catalog.status === "ready" ? (
          <NoEmoji />
        ) : catalog.status === "error" ? (
          <LoadFailed error={undefined} retry={() => void syncCatalog()} />
        ) : (
          <Spinner />
        )
      }
    />
  );
}

function NoEmoji() {
  const { t } = useTranslation(NS);
  return (
    <EmptyState
      emoji="🫥"
      title={t("browse.empty")}
      body={t("browse.emptyBody")}
      action={<Button onPress={() => router.push("/emoji/new-emoji")}>{t("submit.action")}</Button>}
    />
  );
}

/** The server's search: it ranks equal matches by popularity, which the device's copy does not know. */
function Found({ query, header, footer, category }: ListProps & { query: string }) {
  const { t } = useTranslation(NS);
  const results = useQuery({
    ...emojiQueries.search(emojiClient, query, category),
    placeholderData: (previous) => previous,
  });
  const sections = useMemo(() => plain(results.data), [results.data]);
  return (
    <EmojiTiles
      testID="emoji-found"
      sections={sections}
      refresh={() => results.refetch()}
      header={header}
      footer={footer}
      empty={
        notRead(results) ? (
          <NotRead query={results} />
        ) : (
          <EmptyState
            emoji="🔍"
            title={t("browse.noResults", { query })}
            body={t("browse.noResultsBody")}
          />
        )
      }
    />
  );
}

function Popular({ header, footer, category }: ListProps) {
  const { t } = useTranslation(NS);
  const popular = useQuery(emojiQueries.popular(emojiClient));
  const sections = useMemo(
    () => plain(popular.data?.filter(inCategory(category))),
    [popular.data, category],
  );
  return (
    <EmojiTiles
      testID="emoji-popular"
      sections={sections}
      refresh={() => popular.refetch()}
      header={header}
      footer={footer}
      empty={
        notRead(popular) ? (
          <NotRead query={popular} />
        ) : (
          <EmptyState emoji="🌱" title={t("browse.noPopular")} body={t("browse.noPopularBody")} />
        )
      }
    />
  );
}

function Newest({ header, footer, category }: ListProps) {
  const newest = useInfiniteQuery(emojiQueries.newest(emojiClient));
  const sections = useMemo(
    () =>
      plain(
        newest.data?.pages
          .flatMap((page) => page.emojis)
          .map(toCatalogEmoji)
          .filter(inCategory(category)),
      ),
    [newest.data, category],
  );
  return (
    <EmojiTiles
      testID="emoji-newest"
      sections={sections}
      refresh={() => newest.refetch()}
      onEnd={() => loadMore(newest)}
      header={header}
      footer={
        <View>
          {/* A page may hold none of the category: scrolling alone would then never ask for the next. */}
          <LoadMore query={newest} button={category !== undefined} />
          {footer}
        </View>
      }
      empty={
        notRead(newest) ? <NotRead query={newest} /> : newest.hasNextPage ? <View /> : <NoEmoji />
      }
    />
  );
}
