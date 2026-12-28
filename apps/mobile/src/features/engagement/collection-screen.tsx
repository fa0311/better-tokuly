import { useQuery } from "@tanstack/react-query";
import type { engagement } from "@tokuly/api";
import type { SavedKind } from "@tokuly/core/engagement";
import { profileQuery } from "@tokuly/core/profile";
import { router, Stack } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useNameOf } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Page, Spinner } from "#/components/page";
import { useMe } from "#/features/session/store";
import { profileClient } from "#/lib/api";
import { notThere } from "#/lib/errors";
import { useCollection, usePublicCollections } from "./bookmarks";
import { useCollectionName } from "./collection-chooser";
import { CollectionHeader } from "./collection-header";
import { SavedList } from "./saved-list";

/** `/collections/<id>`, as the web's: one collection, for whoever may see it. */
export function CollectionScreen({
  collectionId,
  kind: initialKind,
}: {
  collectionId: string;
  kind?: SavedKind;
}) {
  const { t } = useTranslation("engagement");
  const me = useMe();
  const collectionName = useCollectionName();
  const [kind, setKind] = useState(initialKind);
  const query = useCollection(collectionId);
  const collection = query.data;
  const title = (
    <Stack.Screen
      options={{ title: collection ? collectionName(collection) : t("bookmarks.collections") }}
    />
  );
  if (query.isPending)
    return (
      <>
        {title}
        <Spinner />
      </>
    );
  if (!collection)
    return (
      <>
        {title}
        {/* A read that failed is not "not found": it says so and can be tried again. */}
        {query.error && !notThere(query.error) ? (
          <LoadFailed
            error={query.error}
            namespace="engagement"
            retry={() => void query.refetch()}
          />
        ) : (
          <EmptyState
            emoji="🗂️"
            title={t("bookmarks.notThere")}
            body={t("bookmarks.notThereBody")}
          />
        )}
      </>
    );
  const mine = collection.owner?.id === me?.user?.id;
  return (
    <View testID="collection-screen" className="flex-1 bg-bg pt-3">
      {title}
      <SavedList
        testID="collection-saved"
        collectionId={collection.id}
        kind={kind}
        onKindChange={setKind}
        mine={mine}
        header={
          <CollectionHeader
            collection={collection}
            mine={mine}
            onDeleted={() => (router.canGoBack() ? router.back() : router.replace("/bookmarks"))}
          />
        }
      />
    </View>
  );
}

/** `/collections?user=<handle>`: the collections somebody shows to everybody. */
export function PublicCollectionsScreen({ handle }: { handle: string }) {
  const { t } = useTranslation("engagement");
  const nameOf = useNameOf();
  // The same query the profile uses: coming from there, the person is already known.
  const person = useQuery(profileQuery(profileClient, handle));
  const user = person.data?.profile?.user;
  const collections = usePublicCollections(user?.id ?? "");
  const rows = collections.data?.pages.flatMap((page) => page.collections) ?? [];
  const failed = [person, collections].find((query) => query.isLoadingError);
  return (
    <Page
      testID="public-collections"
      refresh={() => Promise.all([person.refetch(), user && collections.refetch()])}
    >
      <Stack.Screen
        options={{
          title: t("bookmarks.userTitle", { name: user ? nameOf({ user }) : `@${handle}` }),
        }}
      />
      {failed && !notThere(failed.error) ? (
        <LoadFailed
          error={failed.error}
          namespace="engagement"
          retry={() => void failed.refetch()}
        />
      ) : failed || (person.isSuccess && !user) ? (
        <EmptyState emoji="🔍" title={t("bookmarks.notThere")} />
      ) : collections.isPending ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <EmptyState emoji="🗂️" title={t("bookmarks.emptyOther")} />
      ) : (
        <>
          {rows.map((collection) => (
            <CollectionRow key={collection.id} collection={collection} />
          ))}
          <LoadMore button query={collections} />
        </>
      )}
    </Page>
  );
}

function CollectionRow({ collection }: { collection: engagement.Collection }) {
  const { t } = useTranslation("engagement");
  const name = useCollectionName()(collection);
  return (
    <Pressable
      testID={`collection-row-${collection.id}`}
      accessibilityRole="button"
      onPress={() => router.push(`/collections/${collection.id}`)}
      className="gap-0.5 rounded-card border-2 border-line bg-surface px-4 py-3 active:bg-surface-2"
    >
      <Text numberOfLines={1} className="font-black text-ink">
        🗂️ {name}
      </Text>
      {collection.description ? (
        <Text numberOfLines={2} className="text-sm text-ink-soft">
          {collection.description}
        </Text>
      ) : null}
      <Text className="text-xs font-bold text-ink-faint">
        {t("bookmarks.itemCount", { count: collection.itemCount })}
      </Text>
    </Pressable>
  );
}
