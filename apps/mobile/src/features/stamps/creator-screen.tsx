import { useTranslation } from "react-i18next";
import { FlatList } from "react-native";
import { UserRow } from "#/components/identity";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, Gone, NotRead, notRead } from "#/components/page";
import { SafeAreaView } from "#/components/safe-area";
import { NS, useCreatorPacks } from "./data";
import { PackRow } from "./parts";

/** Everything one person sells in the store (the web's `/stamps/creator/<id>`); they lead to their profile. */
export function CreatorScreen({ userId }: { userId: string }) {
  const { t } = useTranslation(NS);
  const query = useCreatorPacks(userId);
  const creator = query.data?.pages[0]?.creator;
  if (userId === "") return <Gone />;
  if (!creator || notRead(query))
    return <NotRead query={query} testID="stamp-creator-error" namespace={NS} />;
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <FlatList
        testID="stamp-creator"
        data={query.data?.pages.flatMap((page) => page.packs)}
        keyExtractor={(pack) => pack.id}
        onEndReached={() => loadMore(query)}
        ListHeaderComponent={
          <UserRow
            testID="stamp-creator-profile"
            user={creator}
            outlined
            detail={t("creator.profile")}
          />
        }
        ListEmptyComponent={<EmptyState emoji="🎨" title={t("creator.empty")} />}
        ListFooterComponent={<LoadMore query={query} />}
        renderItem={({ item }) => <PackRow pack={item} />}
      />
    </SafeAreaView>
  );
}
