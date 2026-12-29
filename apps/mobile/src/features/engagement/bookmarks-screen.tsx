import { FlashList } from "@shopify/flash-list";
import { useQueryClient } from "@tanstack/react-query";
import { engagement, toDate } from "@tokuly/api";
import {
  engagementKeys,
  holdsEverything,
  readReaction,
  type SavedKind,
  type Subject,
} from "@tokuly/core/engagement";
import { Image } from "expo-image";
import { Undo2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { SelectField } from "#/components/form-rows";
import { LoadMore, loadMore } from "#/components/load-more";
import { NewButton } from "#/components/new-button";
import { Gone, ListSkeleton, NotRead, notRead, Section } from "#/components/page";
import { TabPages, Tabs } from "#/components/tabs";
import { toast } from "#/components/toast";
import { Nothing } from "#/features/create/nothing";
import { asAccount } from "#/features/session/as-account";
import { mediaUrl } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { useCollections, useMyReactions } from "./bookmarks";
import { useCollectionName } from "./collection-chooser";
import { CollectionDialog } from "./collection-form";
import { CollectionHeader } from "./collection-header";
import { SavedList, shortDate, subjectOf } from "./saved-list";
import { SubjectCard } from "./subject-card";

export const BOOKMARK_TABS = ["saved", "reactions"] as const;
export type BookmarksTab = (typeof BOOKMARK_TABS)[number];

/**
 * `/bookmarks`, as the web's: what the viewer saved, filed into collections
 * they can make, change, show to others and delete, and what they reacted to.
 */
export function BookmarksScreen({
  tab: initialTab = "saved",
  collection = "",
  kind,
}: {
  tab?: BookmarksTab;
  /** The collection shown first; `""` is everything saved. */
  collection?: string;
  /** The kind shown first, of every one when left out. */
  kind?: SavedKind;
}) {
  const { t } = useTranslation("engagement");
  const [tab, setTab] = useState<BookmarksTab>(initialTab);
  const [collectionId, setCollectionId] = useState(collection);
  const [creating, setCreating] = useState(false);
  return (
    <View testID="bookmarks-screen" className="flex-1 bg-bg">
      {tab === "saved" && (
        <NewButton testID="bookmarks-new-collection" onPress={() => setCreating(true)}>
          {t("bookmarks.newCollection")}
        </NewButton>
      )}
      <View className="px-4 pt-3 pb-2">
        <Tabs
          testID="bookmarks-tab"
          items={BOOKMARK_TABS.map((key) => ({ value: key, label: t(`bookmarks.tabs.${key}`) }))}
          value={tab}
          onChange={setTab}
        />
      </View>
      <TabPages values={BOOKMARK_TABS} value={tab} onChange={setTab}>
        {(page) =>
          page === "saved" ? (
            <Saved collectionId={collectionId} onSelect={setCollectionId} kind={kind} />
          ) : (
            <Reacted />
          )
        }
      </TabPages>
      {creating && (
        <CollectionDialog
          onClose={() => setCreating(false)}
          onSaved={(saved) => setCollectionId(saved.id)}
        />
      )}
    </View>
  );
}

function Saved({
  collectionId,
  onSelect,
  kind: initialKind,
}: {
  collectionId: string;
  onSelect(id: string): void;
  kind: SavedKind | undefined;
}) {
  const { t } = useTranslation("engagement");
  const collections = useCollections();
  const collectionName = useCollectionName();
  const [kind, setKind] = useState(initialKind);
  const selected = collections.data?.find((each) =>
    collectionId ? each.id === collectionId : holdsEverything(each),
  );
  // A collection that was deleted (here or elsewhere) has no list to read.
  const gone = Boolean(collections.data && !selected);
  // A second rail over the kinds would look like the first; the web has a field on a phone too.
  const choice = (
    <Section>
      <SelectField
        testID="bookmarks-collection"
        label={t("bookmarks.collections")}
        value={collectionId}
        onChange={onSelect}
        options={(collections.data ?? []).map((each) => ({
          value: holdsEverything(each) ? "" : each.id,
          label: `${collectionName(each)} ${each.itemCount}`,
        }))}
      />
    </Section>
  );
  return (
    <SavedList
      testID="bookmarks-saved"
      collectionId={collectionId}
      kind={kind}
      onKindChange={setKind}
      mine
      gone={
        gone ? (
          <Gone action={<Button onPress={() => onSelect("")}>{t("bookmarks.showAll")}</Button>} />
        ) : undefined
      }
      header={
        <>
          {collections.isLoadingError ? (
            <NotRead query={collections} namespace="engagement" compact loading={choice} />
          ) : (
            choice
          )}
          {selected && !holdsEverything(selected) && (
            <CollectionHeader collection={selected} mine onDeleted={() => onSelect("")} />
          )}
        </>
      }
    />
  );
}

function Reacted() {
  const query = useMyReactions();
  return (
    <FlashList
      testID="bookmarks-reactions"
      data={query.data?.pages.flatMap((page) => page.subjects) ?? []}
      keyExtractor={(entry) => `${entry.subject?.subject?.type}:${entry.subject?.subject?.id}`}
      contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 48 }}
      ItemSeparatorComponent={() => <View className="h-4" />}
      onEndReached={() => loadMore(query)}
      ListEmptyComponent={
        notRead(query) ? (
          <NotRead query={query} namespace="engagement" loading={<ListSkeleton rows={4} />} />
        ) : (
          <Nothing of="reactions" />
        )
      }
      ListFooterComponent={<LoadMore query={query} />}
      renderItem={({ item }) => {
        const subject = subjectOf(item.subject);
        return item.subject && subject ? (
          <ReactedSubject
            preview={item.subject}
            subject={subject}
            reaction={item.reaction}
            reactedAt={toDate(item.reactedAt)}
          />
        ) : null;
      }}
    />
  );
}

function ReactedSubject({
  preview,
  subject,
  reaction: given,
  reactedAt,
}: {
  preview: engagement.SubjectPreview;
  subject: Subject;
  reaction: engagement.Reaction | undefined;
  reactedAt: Date | undefined;
}) {
  const { t, i18n } = useTranslation("engagement");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const reaction = readReaction(given);
  const takeBack = async () => {
    if (!reaction) return;
    try {
      const done = await asAccount((account) =>
        account.api.service(engagement.ReactionService).removeReaction({
          subject,
          reaction: { kind: reaction.kind, emoji: reaction.emoji },
        }),
      );
      if (!done) return;
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: engagementKeys.myReactions }),
        queryClient.invalidateQueries({ queryKey: engagementKeys.subject(subject) }),
      ]);
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "engagement" }));
    }
  };
  const custom = reaction?.custom ? mediaUrl(reaction.custom.staticUrl || reaction.custom.url) : "";
  return (
    <View testID={`reacted-${subject.id}`} className="gap-1.5">
      <SubjectCard preview={preview} />
      <View className="flex-row items-center gap-2 px-1">
        <View accessible accessibilityLabel={t("reactions.yours")}>
          {custom ? (
            <Image source={custom} style={{ width: 18, height: 18 }} contentFit="contain" />
          ) : (
            <Text className="text-base">
              {reaction?.kind === engagement.ReactionKind.EMOJI
                ? reaction.emoji
                : reaction?.kind === engagement.ReactionKind.DISLIKE
                  ? "👎"
                  : "💜"}
            </Text>
          )}
        </View>
        <Text className="flex-1 text-xs font-bold text-ink-faint">
          {reactedAt ? shortDate(reactedAt, i18n.language) : ""}
        </Text>
        <Button
          testID={`reacted-undo-${subject.id}`}
          size="sm"
          variant="ghost"
          icon={<Undo2 size={16} color={colors["ink-soft"]} />}
          onPress={() => void takeBack()}
        >
          {t("reactions.takeBack")}
        </Button>
      </View>
    </View>
  );
}
