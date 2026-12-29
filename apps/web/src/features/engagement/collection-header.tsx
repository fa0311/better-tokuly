import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { engagement } from "@tokuly/api";
import { isFavorites } from "@tokuly/core/engagement";
import { ENGAGEMENT_ANSWERS } from "@tokuly/core/engagement/answers";
import { Ellipsis, FolderOpen, Globe, Lock, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useNewest } from "#/components/identity";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Menu, type MenuAction } from "#/components/ui/menu";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { bookmarkClient, refreshBookmarks } from "./api";
import { useCollectionName } from "./collection-chooser";
import { CollectionDialog } from "./collection-form";
import { useShareLink } from "./sharing";

/** What a collection is, above what it holds; its owner changes, shows and deletes it from here. */
export function CollectionHeader({
  collection,
  mine,
  onDeleted,
}: {
  collection: engagement.Collection;
  mine: boolean;
  onDeleted(): void;
}) {
  const newest = useNewest();
  const { t } = useTranslation("engagement");
  const queryClient = useQueryClient();
  const name = useCollectionName()(collection);
  const share = useShareLink(`/collections/${collection.id}`, name);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const remove = useMutation({
    mutationFn: () => bookmarkClient().deleteCollection({ collectionId: collection.id }),
    onSuccess: async () => {
      setDeleting(false);
      onDeleted();
      await refreshBookmarks(queryClient);
      say(ENGAGEMENT_ANSWERS, "bookmarks.collectionDeleted");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "engagement" })),
  });
  const actions: MenuAction[] = [];
  if (mine)
    actions.push({
      label: t("bookmarks.edit"),
      icon: <Pencil />,
      onSelect: () => setEditing(true),
    });
  if (collection.public) actions.push(...share.actions);
  if (mine && !isFavorites(collection))
    actions.push({
      label: t("bookmarks.deleteCollection"),
      icon: <Trash2 />,
      danger: true,
      onSelect: () => setDeleting(true),
    });
  const Audience = collection.public ? Globe : Lock;

  return (
    <div className="mb-4">
      <div className="flex items-center gap-2">
        <FolderOpen className="size-5 shrink-0 text-brand" />
        <Heading oneLine className="flex-1">
          {name}
        </Heading>
        <Menu
          title={name}
          trigger={
            <Button variant="ghost" size="icon-sm" aria-label={t("bookmarks.collectionMenu")}>
              <Ellipsis className="size-5" />
            </Button>
          }
          actions={actions}
        />
      </div>
      {collection.description && (
        <p className="mt-1 text-sm whitespace-pre-wrap text-ink-soft">{collection.description}</p>
      )}
      <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs font-bold text-ink-faint">
        <Audience className="size-3.5" aria-hidden />
        <span>{collection.public ? t("bookmarks.public") : t("bookmarks.private")}</span>
        <span>{t("bookmarks.itemCount", { count: collection.itemCount })}</span>
        {!mine && collection.owner && (
          <Link
            to="/collections"
            search={{ user: collection.owner.handle }}
            className="hover:underline"
          >
            {t("bookmarks.by", { handle: newest({ user: collection.owner }).user?.handle ?? "" })}
          </Link>
        )}
      </p>
      {share.sheets}
      {editing && <CollectionDialog collection={collection} onClose={() => setEditing(false)} />}
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={t("bookmarks.deleteCollectionTitle", { name })}
        description={t("bookmarks.deleteCollectionBody")}
        confirmLabel={t("bookmarks.deleteCollection")}
        danger
        loading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
    </div>
  );
}
