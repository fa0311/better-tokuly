import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { type engagement, isNotFound } from "@tokuly/api";
import type { SavedKind } from "@tokuly/core/engagement";
import { Folder } from "lucide-react";
import { useNameOf } from "#/components/identity";
import { ProfileLink } from "#/components/profile";
import { Held } from "#/components/ui/held";
import { LoadFailed } from "#/components/ui/load-failed";
import { LoadMore } from "#/components/ui/load-more";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { profileClient } from "#/lib/api";
import { readFailed } from "#/lib/read-failed";
import { useTranslation } from "#/lib/use-translation";
import type { ProfileSectionProps } from "#/seams/profile";
import { useMe } from "#/stores/session";
import { engagementKeys, useCollection, usePublicCollections } from "./api";
import { useCollectionName } from "./collection-chooser";
import { CollectionHeader } from "./collection-header";
import { SavedList } from "./saved-list";

/** `/collections/<id>`: one collection, for whoever may see it; everybody gets what they may see of it. */
export function CollectionScreen({
  collectionId,
  kind,
  onKindChange,
}: {
  collectionId: string;
  kind: SavedKind | undefined;
  onKindChange(kind: SavedKind | undefined): void;
}) {
  const { t } = useTranslation("engagement");
  const me = useMe();
  const navigate = useNavigate();
  const collectionName = useCollectionName();
  const { data: collection, ...query } = useCollection(collectionId);
  const mine = Boolean(collection && collection.owner?.id === me?.user?.id);
  const back = mine ? "/bookmarks" : "/notes";

  if (readFailed(query) || collection === null) {
    return (
      <Page title={t("bookmarks.collections")} back={back}>
        {query.error && !isNotFound(query.error) ? (
          <LoadFailed
            error={query.error}
            retry={() => void query.refetch()}
            namespace="engagement"
          />
        ) : (
          <EmptyState
            emoji="🗂️"
            title={t("bookmarks.notThere")}
            body={t("bookmarks.notThereBody")}
          />
        )}
      </Page>
    );
  }
  return (
    <Page title={collection ? collectionName(collection) : t("bookmarks.collections")} back={back}>
      <div className="mx-auto max-w-2xl">
        {collection ? (
          <>
            <CollectionHeader
              collection={collection}
              mine={mine}
              onDeleted={() => void navigate({ to: "/bookmarks", replace: true })}
            />
            <SavedList
              collectionId={collection.id}
              kind={kind}
              onKindChange={onKindChange}
              mine={mine}
            />
          </>
        ) : (
          <Held>
            <Skeleton className="h-24 rounded-card" />
          </Held>
        )}
      </div>
    </Page>
  );
}

/** `/collections?user=<handle>`: the collections somebody shows to everybody. */
export function PublicCollectionsScreen({ handle }: { handle: string }) {
  const { t } = useTranslation("engagement");
  const nameOf = useNameOf();
  const owner = useQuery({
    queryKey: [...engagementKeys.publicCollections(""), handle],
    queryFn: async () =>
      (await profileClient().getProfile({ by: { case: "handle", value: handle } })).profile?.user ??
      null,
  });
  const collections = usePublicCollections(owner.data?.id ?? "");
  const rows = collections.data?.pages.flatMap((page) => page.collections) ?? [];
  const gone = owner.isSuccess && !owner.data;
  const failed = [owner, collections].find((query) => readFailed(query));

  return (
    <Page
      title={t("bookmarks.userTitle", {
        name: owner.data ? nameOf({ user: owner.data }) : `@${handle}`,
      })}
      back="/notes"
    >
      <div className="mx-auto flex max-w-2xl flex-col gap-3">
        {failed?.error && !isNotFound(failed.error) ? (
          <LoadFailed
            error={failed.error}
            retry={() => void failed.refetch()}
            namespace="engagement"
          />
        ) : failed || gone ? (
          <EmptyState emoji="🔍" title={t("bookmarks.notThere")} />
        ) : (
          <>
            {collections.isPending && (
              <Held>
                <Skeleton className="h-20 rounded-card" />
              </Held>
            )}
            {collections.isSuccess && rows.length === 0 && (
              <EmptyState emoji="🗂️" title={t("bookmarks.emptyOther")} />
            )}
            {rows.map((collection) => (
              <CollectionRow key={collection.id} collection={collection} />
            ))}
            <LoadMore query={collections} />
          </>
        )}
      </div>
    </Page>
  );
}

function CollectionRow({ collection }: { collection: engagement.Collection }) {
  const { t } = useTranslation("engagement");
  const name = useCollectionName()(collection);
  return (
    <Link
      to="/collections/$collectionId"
      params={{ collectionId: collection.id }}
      className="sticker pressable flex items-center gap-3 rounded-card bg-surface px-4 py-3"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-sky text-[#17122b]">
        <Folder className="size-5" strokeWidth={2.5} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-black">{name}</span>
        {collection.description && (
          <span className="block truncate text-sm text-ink-soft">{collection.description}</span>
        )}
        <span className="mt-0.5 block text-xs font-bold text-ink-faint">
          {t("bookmarks.itemCount", { count: collection.itemCount })}
        </span>
      </span>
    </Link>
  );
}

/** 「コレクション」 among a profile's links: what they show to everybody, or one's own. */
export function ProfileCollectionsLink({ user, isSelf }: ProfileSectionProps) {
  const { t } = useTranslation("engagement");
  return (
    <ProfileLink
      emoji="🗂️"
      label={t("bookmarks.collections")}
      link={isSelf ? { to: "/bookmarks" } : { to: "/collections", search: { user: user.handle } }}
      testId="profile-link-collections"
    />
  );
}
