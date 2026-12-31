import type { common } from "@tokuly/api";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { profileHref, UserFace, UserHandle, UserName, useIdentity } from "#/components/identity";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, Gone, NotRead, notRead } from "#/components/page";
import { Row } from "#/components/row";
import { SafeAreaView } from "#/components/safe-area";
import { FlatList } from "#/components/scroll-view";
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
        ListHeaderComponent={<CreatorCard creator={creator} />}
        ListEmptyComponent={<EmptyState emoji="🎨" title={t("creator.empty")} />}
        ListFooterComponent={<LoadMore query={query} />}
        renderItem={({ item }) => <PackRow pack={item} />}
      />
    </SafeAreaView>
  );
}

/** The person whose packs these are, over them. */
function CreatorCard({ creator }: { creator: common.UserSummary }) {
  const { t } = useTranslation(NS);
  return (
    <View className="px-4 pt-3 pb-4">
      <Row
        card
        testID="stamp-creator-profile"
        link={profileHref(useIdentity({ user: creator }))}
        leading={<UserFace user={creator} size="lg" outlined link={false} />}
        title={<UserName user={creator} size="lg" link={false} />}
        below={
          <>
            <UserHandle user={creator} className="font-bold text-ink-soft" />
            <Text className="mt-0.5 text-sm font-bold text-brand">{t("creator.profile")}</Text>
          </>
        }
      />
    </View>
  );
}
