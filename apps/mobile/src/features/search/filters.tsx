import { useQuery } from "@tanstack/react-query";
import { formatNumber } from "@tokuly/core/format";
import { peopleNamed } from "@tokuly/core/friends";
import { fromTagQuery, isTagQuery, SORTS, type Sort, toTagQuery } from "@tokuly/core/search";
import { ArrowUpDown, Hash } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { FilterChip } from "#/components/choice-chips";
import { UserFace, useHandleOf, useNameOf } from "#/components/identity";
import { profileClient } from "#/lib/api";
import { useTheme } from "#/lib/theme";

/** What narrows and orders the results of a query. */
export interface Narrowed {
  query: string;
  sort?: Sort;
  /** Only what this account posted. */
  owner?: string;
}

/**
 * The order of the results, "tags only" and how many there are, and under them whose they are when
 * only one person's: the line has its height before the number is known.
 */
export function Filters({
  asked,
  total,
  onChange,
}: {
  asked: Narrowed;
  total: number | undefined;
  onChange(next: Narrowed): void;
}) {
  const { t, i18n } = useTranslation("search");
  const { colors } = useTheme();
  const [ordering, setOrdering] = useState(false);
  const tagsOnly = isTagQuery(asked.query);
  const { query, sort, owner } = asked;
  const order = sort ?? "relevance";
  return (
    <View className="gap-2 px-4 pb-3">
      <View className="flex-row items-center gap-2">
        <FilterChip
          testID="search-sort"
          active={sort !== undefined}
          label={t(`sort.${order}`)}
          others={(["relevance", ...SORTS] as const).map((each) => t(`sort.${each}`))}
          accessibilityLabel={t("sort.label", { order: t(`sort.${order}`) })}
          leading={<ArrowUpDown size={14} color={sort ? colors["on-brand"] : colors["ink-soft"]} />}
          onPress={() => setOrdering(true)}
        />
        <FilterChip
          testID="search-tags-only"
          active={tagsOnly}
          label={t("filters.tagsOnly")}
          leading={<Hash size={14} color={tagsOnly ? colors["on-brand"] : colors["ink-soft"]} />}
          onPress={() =>
            onChange({ sort, owner, query: tagsOnly ? fromTagQuery(query) : toTagQuery(query) })
          }
        />
        {total !== undefined && total > 0 && (
          <Text
            testID="search-total"
            numberOfLines={1}
            className="min-w-0 flex-1 text-right text-xs font-bold text-ink-soft"
          >
            {t("results.total", { count: total, formatted: formatNumber(i18n.language, total) })}
          </Text>
        )}
      </View>
      {owner && (
        <View className="items-start">
          <OwnerChip owner={owner} onClear={() => onChange({ query, sort })} />
        </View>
      )}
      <ActionSheet
        visible={ordering}
        title={t("sort.label", { order: t(`sort.${order}`) })}
        onClose={() => setOrdering(false)}
        actions={([undefined, ...SORTS] as const).map((each) => ({
          key: `sort-${each ?? "relevance"}`,
          label: t(`sort.${each ?? "relevance"}`),
          checked: each === sort,
          onPress: () => each !== sort && onChange({ query, owner, sort: each }),
        }))}
      />
    </View>
  );
}

/** "Only by this person": who it is, and the way to search everyone again. */
function OwnerChip({ owner, onClear }: { owner: string; onClear(): void }) {
  const { t } = useTranslation("search");
  const nameOf = useNameOf();
  const handleOf = useHandleOf();
  const user = useQuery(peopleNamed(profileClient, [owner])).data?.[0];
  const name = (user && (nameOf({ user }) || handleOf({ user }))) || t("filters.someone");
  return (
    <FilterChip
      testID="search-owner-clear"
      active
      label={`${t("filters.owner", { name })} ✕`}
      accessibilityLabel={`${t("filters.owner", { name })}. ${t("filters.clearOwner")}`}
      leading={user && <UserFace user={user} size="xs" link={false} />}
      onPress={onClear}
    />
  );
}
