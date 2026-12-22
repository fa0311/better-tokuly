import { useTranslation } from "react-i18next";
import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { UserRow } from "#/components/identity";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { notThere } from "#/lib/errors";
import { NS, useCreatorPacks } from "./data";
import { PackRow } from "./parts";

/** Everything one person sells in the store (the web's `/stamps/creator/<id>`); they lead to their profile. */
export function CreatorScreen({ userId }: { userId: string }) {
  const { t } = useTranslation(NS);
  const query = useCreatorPacks(userId);
  const creator = query.data?.pages[0]?.creator;
  if (query.isPending && userId !== "") return <Spinner />;
  if (query.isLoadingError && !notThere(query.error))
    return (
      <LoadFailed
        testID="stamp-creator-error"
        error={query.error}
        retry={() => void query.refetch()}
        namespace={NS}
      />
    );
  if (!creator) return <EmptyState emoji="🧭" title={t("creator.notFound")} />;
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <FlatList
        testID="stamp-creator"
        data={query.data?.pages.flatMap((page) => page.packs)}
        keyExtractor={(pack) => pack.id}
        onEndReached={() => loadMore(query)}
        ListHeaderComponent={
          <UserRow testID="stamp-creator-profile" user={creator} detail={t("creator.profile")} />
        }
        ListEmptyComponent={<EmptyState emoji="🎨" title={t("creator.empty")} />}
        ListFooterComponent={<LoadMore query={query} />}
        renderItem={({ item }) => <PackRow pack={item} />}
      />
    </SafeAreaView>
  );
}
