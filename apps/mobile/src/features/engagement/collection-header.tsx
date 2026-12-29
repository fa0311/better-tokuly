import { useQueryClient } from "@tanstack/react-query";
import type { engagement } from "@tokuly/api";
import { isFavorites } from "@tokuly/core/engagement";
import { ENGAGEMENT_ANSWERS } from "@tokuly/core/engagement/answers";
import { router } from "expo-router";
import {
  FolderOpen,
  Globe,
  Lock,
  MoreHorizontal,
  Pencil,
  Share2,
  Trash2,
} from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { Heading } from "#/components/block";
import { confirm } from "#/components/confirm";
import { IconButton } from "#/components/icon-button";
import { useNewest } from "#/components/identity";
import { StandsOnTop } from "#/components/stands-on-top";
import { toast } from "#/components/toast";
import { currentAccount } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { bookmarkClient, refreshBookmarks } from "./bookmarks";
import { useCollectionName } from "./collection-chooser";
import { CollectionDialog } from "./collection-form";
import { useShareLink } from "./share-sheet";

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
  const { t } = useTranslation("engagement");
  const { colors } = useTheme();
  const newest = useNewest();
  const queryClient = useQueryClient();
  const name = useCollectionName()(collection);
  const share = useShareLink(`/collections/${collection.id}`, name);
  const [menu, setMenu] = useState(false);
  const [editing, setEditing] = useState(false);
  const remove = async () => {
    const owner = currentAccount();
    const yes = await confirm({
      title: t("bookmarks.deleteCollectionTitle", { name }),
      description: t("bookmarks.deleteCollectionBody"),
      confirmLabel: t("bookmarks.deleteCollection"),
      danger: true,
    });
    if (!yes) return;
    try {
      const done = await asAccount(
        () => bookmarkClient().deleteCollection({ collectionId: collection.id }),
        owner,
      );
      if (!done) return;
      onDeleted();
      await refreshBookmarks(queryClient);
      say(ENGAGEMENT_ANSWERS, "bookmarks.collectionDeleted");
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "engagement" }));
    }
  };
  const actions: SheetAction[] = [];
  if (mine)
    actions.push({
      key: "edit",
      label: t("bookmarks.edit"),
      icon: <Pencil size={20} color={colors.ink} />,
      onPress: () => setEditing(true),
    });
  if (collection.public)
    actions.push({
      key: "share",
      label: t("share.label"),
      icon: <Share2 size={20} color={colors.ink} />,
      onPress: share.open,
    });
  if (mine && !isFavorites(collection))
    actions.push({
      key: "delete",
      label: t("bookmarks.deleteCollection"),
      icon: <Trash2 size={20} color={colors.danger} />,
      destructive: true,
      onPress: () => void remove(),
    });
  const Audience = collection.public ? Globe : Lock;
  const { owner } = collection;
  return (
    <StandsOnTop testID="collection-header" className="gap-1">
      <View className="flex-row items-center gap-2">
        <FolderOpen size={20} color={colors.brand} />
        <Heading oneLine inLine="fills">
          {name}
        </Heading>
        <IconButton
          testID="collection-menu"
          label={t("bookmarks.collectionMenu")}
          icon={<MoreHorizontal size={22} color={colors.ink} />}
          onPress={() => setMenu(true)}
        />
      </View>
      {collection.description ? (
        <Text className="text-sm text-ink-soft">{collection.description}</Text>
      ) : null}
      <View className="flex-row flex-wrap items-center gap-2">
        <Audience size={14} color={colors["ink-faint"]} />
        <Text className="text-xs font-bold text-ink-faint">
          {collection.public ? t("bookmarks.public") : t("bookmarks.private")}
        </Text>
        <Text className="text-xs font-bold text-ink-faint">
          {t("bookmarks.itemCount", { count: collection.itemCount })}
        </Text>
        {!mine && owner && (
          <Text
            testID="collection-owner"
            accessibilityRole="link"
            onPress={() => router.push(`/collections?user=${encodeURIComponent(owner.handle)}`)}
            className="text-xs font-bold text-ink-soft"
          >
            {t("bookmarks.by", { handle: newest({ user: owner }).user?.handle ?? "" })}
          </Text>
        )}
      </View>
      <ActionSheet visible={menu} onClose={() => setMenu(false)} actions={actions} />
      {share.sheet}
      {editing && <CollectionDialog collection={collection} onClose={() => setEditing(false)} />}
    </StandsOnTop>
  );
}
