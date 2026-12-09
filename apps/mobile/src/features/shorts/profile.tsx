import type { FeedContext } from "@tokuly/core/shorts";
import { router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, ErrorNote, Spinner } from "#/components/page";
import { useProfileEnd } from "#/components/profile";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";
import { useShortList } from "./data";
import { ShortTile, watch } from "./grid";

/**
 * The shorts of a person on their profile, across their channels, as the
 * viewer may see them (`ListUserShorts`), as on the web. A tile opens the
 * swipe feed over the same list; "ぜんぶ見る" leads to the channel when they
 * all come from one.
 */
function ProfileShorts({ user }: ProfileSectionProps) {
  const { t } = useTranslation("shorts");
  const { colors } = useTheme();
  const context: FeedContext = { kind: "user", key: user.id };
  const query = useShortList(context);
  useProfileEnd(() => loadMore(query));
  if (query.isPending) return <Spinner />;
  if (query.isError)
    return <ErrorNote>{errorMessage(query.error, { namespace: "shorts" })}</ErrorNote>;
  const list = query.data.pages.flatMap((page) => page.entries.map((entry) => entry.short));
  if (list.length === 0) return <EmptyState emoji="🎬" title={t("profile.empty")} />;
  const handles = new Set(list.map((short) => short.channel?.handle ?? ""));
  const handle = handles.size === 1 ? ([...handles][0] ?? "") : "";
  return (
    <View testID="profile-shorts" className="-mx-4">
      <View className="flex-row flex-wrap px-0.5">
        {list.map((short) => (
          <ShortTile key={short.id} short={short} onPress={() => watch(context, short)} />
        ))}
      </View>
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
