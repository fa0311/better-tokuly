import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import type { engagement } from "@tokuly/api";
import {
  collectionsToChoose,
  engagementKeys,
  holdsEverything,
  isFavorites,
  putsOnMap,
  type Subject,
} from "@tokuly/core/engagement";
import { ENGAGEMENT_ANSWERS } from "@tokuly/core/engagement/answers";
import {
  COLLECTION_FIELD_OF_REASON,
  COLLECTION_NAME_MAX,
  collectionNameRule,
} from "@tokuly/core/engagement/rules";
import { BookmarkX } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { sentFields, showRefusal, useAppForm } from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { FillsDown, Held } from "#/components/held";
import { NotRead, notRead, Section, Skeleton } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { FieldRow } from "#/components/text-field";
import { asAccount } from "#/features/session/as-account";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { bookmarkClient, refreshBookmarks, useBookmark, useCollectionsFor } from "./bookmarks";
import { useEngagement } from "./data";

/** A collection's name as people see it: everything saved is "ぜんぶ", and お気に入り is everybody's. */
export function useCollectionName() {
  const { t } = useTranslation("engagement");
  return (collection: Pick<engagement.Collection, "name" | "kind">) => {
    if (holdsEverything(collection)) return t("bookmarks.defaultCollection");
    return isFavorites(collection) ? t("bookmarks.favorites") : collection.name;
  };
}

/** How much of the window's height the sheet takes: the list that arrives moves nothing in it. */
const SHEET_HEIGHT = 0.6;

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
  const { colors } = useTheme();
  const { t } = useTranslation("engagement");
  const queryClient = useQueryClient();
  const collectionName = useCollectionName();
  const collections = useCollectionsFor(subject, visible);
  // Unread is quiet: the collections say what is saved; this only offers to take it out of all of them.
  const { data: state } = useEngagement(subject, visible);
  const bookmark = useBookmark(subject);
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
  const form = useAppForm({
    defaultValues: { name: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const created = await asAccount(() =>
          bookmarkClient().createCollection({ name: value.name.trim() }),
        );
        if (!created) return;
        if (created.collection) await bookmark.save(created.collection.id);
        sentFields(formApi, value, ["name"]);
        await Promise.all([reread(), refreshBookmarks(queryClient)]);
      } catch (error) {
        showRefusal(formApi, error, COLLECTION_FIELD_OF_REASON, "engagement");
      }
    },
  });
  const typed = useStore(form.store, (state) => state.values.name.trim() !== "");
  const creating = useStore(form.store, (state) => state.isSubmitting);
  const stopSaving = async () => {
    if ((await bookmark.remove()) === false) {
      say(ENGAGEMENT_ANSWERS, "bookmarks.removed");
      onClose();
    }
  };
  const saved = state?.bookmarked ?? false;
  const named = collectionsToChoose(collections.data ?? [], subject);

  return (
    <Sheet visible={visible} onClose={onClose} testID="collection-chooser" height={SHEET_HEIGHT}>
      <FormScrollView
        contentContainerClassName="gap-3 px-4 pb-6"
        footer={
          <>
            <Button testID="collection-done" block onPress={onClose}>
              {t("bookmarks.done")}
            </Button>
            {/* Has its room before anything is saved: the first switch moves nothing. */}
            <View
              className={saved ? "" : "opacity-0"}
              pointerEvents={saved ? "auto" : "none"}
              accessibilityElementsHidden={!saved}
              importantForAccessibility={saved ? "auto" : "no-hide-descendants"}
            >
              <Button
                variant="ghost"
                block
                tint="danger"
                icon={<BookmarkX size={16} color={colors["word-danger"]} />}
                onPress={() => void stopSaving()}
              >
                {t("bookmarks.remove")}
              </Button>
            </View>
          </>
        }
      >
        <Heading>{t("bookmarks.chooserTitle")}</Heading>
        <Text className="text-sm text-ink-soft">{t("bookmarks.chooserLead")}</Text>
        <FillsDown>
          {notRead(collections) ? (
            <NotRead
              query={collections}
              compact
              // How many there are is not known, and a new one is written right under them.
              loading={
                <Held>
                  <View className="gap-2">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </View>
                </Held>
              }
            />
          ) : named.length === 0 ? (
            <Text className="py-2 text-sm text-ink-soft">{t("bookmarks.noCollections")}</Text>
          ) : (
            <Section onSheet>
              {named.map((collection) => (
                <SwitchRow
                  key={collection.id}
                  testID={`collection-${collection.id}`}
                  label={collectionName(collection)}
                  hint={
                    putsOnMap(collection, subject)
                      ? `${collection.itemCount} · ${t("bookmarks.favoritesHint")}`
                      : String(collection.itemCount)
                  }
                  value={collection.containsSubject}
                  disabled={busy || creating}
                  onChange={() => void toggle(collection)}
                />
              ))}
            </Section>
          )}
          <FieldRow>
            <View className="min-w-0 flex-1">
              <form.AppField name="name" validators={{ onChange: collectionNameRule }}>
                {(field) => (
                  <field.TextField
                    namespace="engagement"
                    testID="collection-new"
                    label={t("bookmarks.newCollection")}
                    maxLength={COLLECTION_NAME_MAX}
                  />
                )}
              </form.AppField>
            </View>
            <View>
              <form.AppForm>
                <form.SubmitButton testID="collection-create" size="sm" disabled={!typed || busy}>
                  {t("bookmarks.create")}
                </form.SubmitButton>
              </form.AppForm>
            </View>
          </FieldRow>
        </FillsDown>
      </FormScrollView>
    </Sheet>
  );
}
