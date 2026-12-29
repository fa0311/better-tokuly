import { useQuery } from "@tanstack/react-query";
import { formatNumber } from "@tokuly/core/format";
import { peopleNamed } from "@tokuly/core/friends";
import { fromTagQuery, isTagQuery, SORTS, type Sort, toTagQuery } from "@tokuly/core/search";
import { Hash } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ChoiceChips, FilterChip } from "#/components/choice-chips";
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

/** The order of the results, "tags only", whose they are when only one person's, and how many. */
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
  const tagsOnly = isTagQuery(asked.query);
  const { query, sort, owner } = asked;
  const order = sort ?? "relevance";
  return (
    <View className="gap-2 px-4 pb-3">
      <ChoiceChips
        testID="search-sort"
        label={t("sort.label", { order: t(`sort.${order}`) })}
        options={(["relevance", ...SORTS] as const).map((value) => ({
          value,
          label: t(`sort.${value}`),
        }))}
        value={order}
        onChange={(value) => onChange({ query, owner, sort: SORTS.find((each) => each === value) })}
      />
      <View className="flex-row flex-wrap items-center gap-2">
        <FilterChip
          testID="search-tags-only"
          active={tagsOnly}
          label={t("filters.tagsOnly")}
          leading={<Hash size={16} color={tagsOnly ? colors["on-brand"] : colors["ink-soft"]} />}
          onPress={() =>
            onChange({ sort, owner, query: tagsOnly ? fromTagQuery(query) : toTagQuery(query) })
          }
        />
        {owner && <OwnerChip owner={owner} onClear={() => onChange({ query, sort })} />}
        {total !== undefined && total > 0 && (
          <Text testID="search-total" className="ml-auto text-xs font-bold text-ink-soft">
            {t("results.total", { count: total, formatted: formatNumber(i18n.language, total) })}
          </Text>
        )}
      </View>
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
