import type { FeedContext } from "@tokuly/core/shorts";
import { router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { ProfileRows, useProfileEnd } from "#/components/profile";
import { Nothing } from "#/features/create/nothing";
import { useTheme } from "#/lib/theme";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";
import { useShortList } from "./data";
import { ShortTile, useShortTiles, watch } from "./grid";

/** A list as rows of `size`. */
function chunk<T>(list: readonly T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(list.length / size) }, (_, row) =>
    list.slice(row * size, (row + 1) * size),
  );
}

/**
 * The shorts of a person on their profile, across their channels, as the
 * viewer may see them (`ListUserShorts`), as on the web. A tile opens the
 * swipe feed over the same list; "ぜんぶ見る" leads to the channel when they
 * all come from one.
 */
function ProfileShorts({ user, isSelf }: ProfileSectionProps) {
  const { t } = useTranslation("shorts");
  const { colors } = useTheme();
  const context: FeedContext = { kind: "user", key: user.id };
  const query = useShortList(context);
  useProfileEnd(() => loadMore(query));
  const pages = query.data?.pages;
  const list = useMemo(
    () => pages?.flatMap((page) => page.entries.map((entry) => entry.short)) ?? [],
    [pages],
  );
  // As many tiles a row as the grid: the page's list draws rows, not tiles.
  const { columns } = useShortTiles();
  const rows = useMemo(() => chunk(list, columns), [list, columns]);
  if (query.isPending) return <Spinner />;
  if (query.isLoadingError)
    return <LoadFailed error={query.error} namespace="shorts" retry={() => void query.refetch()} />;
  if (list.length === 0)
    return isSelf ? (
      <Nothing of="ownShorts" />
    ) : (
      <EmptyState emoji="🎬" title={t("profile.empty")} />
    );
  const handles = new Set(list.map((short) => short.channel?.handle ?? ""));
  const handle = handles.size === 1 ? ([...handles][0] ?? "") : "";
  return (
    <View testID="profile-shorts" className="-mx-4">
      <ProfileRows
        data={rows}
        keyExtractor={(row) => row[0]?.id ?? ""}
        renderItem={(row) => (
          <View className="flex-row px-0.5">
            {row.map((short) => (
              <ShortTile key={short.id} short={short} onPress={() => watch(context, short)} />
            ))}
          </View>
        )}
      />
      <LoadMore query={query} />
      {handle ? (
        <Pressable
          testID="profile-shorts-all"
          accessibilityRole="link"
          onPress={() =>
            router.push({ pathname: "/c/[handle]", params: { handle, tab: "shorts" } })
          }
          className="min-h-11 flex-row items-center justify-center gap-1"
        >
          <Text className="text-sm font-bold text-ink-soft">{t("profile.all")}</Text>
          <ChevronRight size={16} color={colors["ink-soft"]} />
        </Pressable>
      ) : null}
    </View>
  );
}

export default [
  { id: "shorts", slot: "tab", order: 40, label: "shorts:profile.title", Component: ProfileShorts },
] satisfies ProfileSection[];
