import type { search } from "@tokuly/api";
import { fromTagQuery, isTagQuery, type Kind } from "@tokuly/core/search";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { EmptyState } from "#/components/page";
import { useTrending } from "./data";
import type { Narrowed } from "./filters";
import { KindPills } from "./kind-pills";
import { Pill } from "./pill";

/** Queries of others offered when one's own found nothing. */
const TRENDS = 8;

/** Nothing found is no dead end: ways to widen the search, what others look for, other places. */
export function NoResults({
  asked,
  others,
  counts,
  onKind,
  onChange,
  onSearch,
  onExplore,
}: {
  asked: Narrowed;
  /** The other tabs that do match. */
  others: readonly Kind[];
  counts: ReadonlyMap<search.SearchKind, number>;
  onKind(kind: Kind): void;
  onChange(next: Narrowed): void;
  /** Searches everywhere. */
  onSearch(query: string): void;
  onExplore(): void;
}) {
  const { t } = useTranslation("search");
  const { query, sort, owner } = asked;
  const plain = fromTagQuery(query);
  const trends = (useTrending().data?.queries ?? [])
    .filter((item) => item.query.toLowerCase() !== query.toLowerCase())
    .slice(0, TRENDS);
  return (
    <View testID="search-empty" className="gap-5 pb-12">
      <EmptyState
        emoji="🔍"
        title={t("empty.title", { query })}
        body={`${t("empty.tipSpelling")}\n${t("empty.tipFewer")}`}
      />
      {others.length > 0 && (
        <Idea title={t("empty.otherTabs")}>
          <KindPills kinds={others} counts={counts} onKind={onKind} />
        </Idea>
      )}
      {owner && (
        <Idea title={t("empty.ownerFiltered")}>
          <Pill
            testID="search-everyone"
            label={t("empty.searchEveryone")}
            onPress={() => onChange({ query, sort })}
          />
        </Idea>
      )}
      {isTagQuery(query) && plain !== "" && (
        <Idea title={t("empty.tagsOnly")}>
          <Pill
            testID="search-everything"
            label={t("empty.searchEverything", { query: plain })}
            onPress={() => onChange({ query: plain, sort, owner })}
          />
        </Idea>
      )}
      <Idea title={t("empty.elsewhere")}>
        <Pill testID="search-to-explore" label={t("empty.explore")} onPress={onExplore} />
        <Pill
          testID="search-to-friends"
          label={t("empty.friends")}
          onPress={() => router.push("/add-friend")}
        />
        <Pill
          testID="search-to-stamps"
          label={t("empty.stamps")}
          onPress={() => router.push("/stamps")}
        />
        <Pill
          testID="search-to-news"
          label={t("empty.news")}
          onPress={() => router.push("/news")}
        />
      </Idea>
      {/* Last: it may come later than the rest, and moves nothing there. */}
      {trends.length > 0 && (
        <Idea title={t("empty.trending")}>
          {trends.map((item) => (
            <Pill
              key={item.query}
              testID={`search-idea-${item.query}`}
              label={item.query}
              onPress={() => onSearch(item.query)}
            />
          ))}
        </Idea>
      )}
    </View>
  );
}

function Idea({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-2 px-4">
      <Text className="text-sm font-black text-ink-soft">{title}</Text>
      <View className="flex-row flex-wrap gap-2">{children}</View>
    </View>
  );
}
