import { useQueryClient } from "@tanstack/react-query";
import type { engagement } from "@tokuly/api";
import { engagementKeys, type Subject } from "@tokuly/core/engagement";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { SwitchRow } from "#/components/form-rows";
import { NotRead, notRead } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import {
  bookmarkClient,
  COLLECTION_NAME_MAX,
  refreshBookmarks,
  useBookmark,
  useCollectionsFor,
} from "./bookmarks";
import { useEngagement } from "./data";

/** A collection's name as people see it: the default one is "ぜんぶ". */
export function useCollectionName() {
  const { t } = useTranslation("engagement");
  return (collection: Pick<engagement.Collection, "name" | "isDefault">) =>
    collection.isDefault ? t("bookmarks.defaultCollection") : collection.name;
}

/**
 * Which of the viewer's collections hold a subject, as the web's chooser:
 * switch one on to add it, off to take it out, make a new collection on the
 * spot, or stop saving it altogether.
 */
export function CollectionChooser({
  subject,
  visible,
  onClose,
}: {
  subject: Subject;
  visible: boolean;
  onClose(): void;
}) {
  const { t } = useTranslation("engagement");
  const queryClient = useQueryClient();
  const collections = useCollectionsFor(subject, visible);
  const { data: state } = useEngagement(subject, visible);
  const bookmark = useBookmark(subject);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const reread = () =>
    queryClient.invalidateQueries({ queryKey: engagementKeys.collectionsFor(subject) });

  const toggle = async (collection: engagement.Collection) => {
    setBusy(true);
    if (collection.containsSubject) await bookmark.remove(collection.id);
    else await bookmark.save(collection.id);
    await reread();
    setBusy(false);
  };
  const create = async () => {
    setBusy(true);
    try {
      const created = await asAccount(() =>
        bookmarkClient().createCollection({ name: name.trim() }),
      );
      if (created?.collection) await bookmark.save(created.collection.id);
      setName("");
      await Promise.all([reread(), refreshBookmarks(queryClient)]);
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "engagement" }));
    } finally {
      setBusy(false);
    }
  };
  const stopSaving = async () => {
    if ((await bookmark.remove()) === false) {
      toast(t("bookmarks.removed"));
      onClose();
    }
  };
  const named = collections.data?.filter((collection) => !collection.isDefault) ?? [];

  return (
    <Sheet visible={visible} onClose={onClose} testID="collection-chooser">
      <View className="gap-3 px-4 pb-6">
        <Text className="text-lg font-black text-ink">{t("bookmarks.chooserTitle")}</Text>
        <Text className="text-sm text-ink-soft">{t("bookmarks.chooserLead")}</Text>
        {notRead(collections) ? (
          <NotRead query={collections} compact />
        ) : named.length === 0 ? (
          <Text className="py-2 text-sm text-ink-soft">{t("bookmarks.noCollections")}</Text>
        ) : (
          named.map((collection) => (
            <SwitchRow
              key={collection.id}
              testID={`collection-${collection.id}`}
              label={collection.name}
              hint={String(collection.itemCount)}
              value={collection.containsSubject}
              disabled={busy}
              onChange={() => void toggle(collection)}
            />
          ))
        )}
        <View className="flex-row items-end gap-2">
          <View className="min-w-0 flex-1">
            <TextField
              testID="collection-new"
              label={t("bookmarks.newCollection")}
              value={name}
              onChangeText={setName}
              maxLength={COLLECTION_NAME_MAX}
            />
          </View>
          <View>
            <Button
              testID="collection-create"
              size="sm"
              disabled={!name.trim() || busy}
              onPress={() => void create()}
            >
              {t("bookmarks.create")}
            </Button>
          </View>
        </View>
        <View className="flex-row justify-end gap-2 pt-2">
          {state?.bookmarked ? (
            <Button variant="ghost" onPress={() => void stopSaving()}>
              {t("bookmarks.remove")}
            </Button>
          ) : null}
          <Button testID="collection-done" onPress={onClose}>
            {t("bookmarks.done")}
          </Button>
        </View>
      </View>
    </Sheet>
  );
}
