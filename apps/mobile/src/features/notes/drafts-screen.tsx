import { FlashList } from "@shopify/flash-list";
import { type notes, toMillis } from "@tokuly/api";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { router } from "expo-router";
import { Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { loadMore } from "#/components/load-more";
import { NotRead, notRead } from "#/components/page";
import { SwipeableRow } from "#/components/swipeable-row";
import { Nothing } from "#/features/create/nothing";
import { reasonText } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { usePullRefresh } from "#/lib/pull-refresh";
import { say } from "#/lib/say";
import { useDeleteDraft, usePublishDraft } from "./actions";
import { composeHref } from "./compose-href";
import { useDrafts } from "./data";

const when = (ms: number) =>
  new Date(ms).toLocaleString(i18n.language, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

/**
 * The drafts kept on the server (they follow the account to every device)
 * and the notes scheduled for later: a tap goes on writing one, a long
 * press posts it now or deletes it, a swipe to the left deletes it.
 */
export function DraftsScreen() {
  const { t } = useTranslation("notes");
  const drafts = useDrafts();
  const refresh = usePullRefresh(() => drafts.refetch());
  const publish = usePublishDraft();
  const remove = useDeleteDraft();
  const [menuFor, setMenuFor] = useState<notes.Draft | null>(null);
  const deleteDraft = (draft: notes.Draft) =>
    void remove(draft).then((gone) => {
      if (gone) say(NOTES_ANSWERS, "drafts.deleted");
    });
  const list = drafts.data?.pages.flatMap((page) => page.drafts) ?? [];

  if (notRead(drafts)) return <NotRead query={drafts} />;
  return (
    <View className="flex-1 bg-bg" testID="drafts-screen">
      <FlashList
        data={list}
        keyExtractor={(draft) => draft.id}
        renderItem={({ item }) => (
          <SwipeableRow
            testID={`draft-swipe-${item.id}`}
            right={{
              key: "delete",
              label: t("drafts.delete"),
              tone: "danger",
              icon: <Trash2 size={20} color="white" />,
              onPress: () => deleteDraft(item),
            }}
          >
            <Pressable
              testID={`draft-${item.id}`}
              accessibilityRole="button"
              onPress={() => router.push(composeHref({ draft: item.id }))}
              onLongPress={() => setMenuFor(item)}
              className="gap-1 border-b border-line bg-surface px-4 py-3 active:bg-surface-2"
            >
              <Text className="text-base text-ink" numberOfLines={3}>
                {item.content?.text || t("drafts.noText")}
              </Text>
              <View className="flex-row flex-wrap gap-x-3">
                {item.attachments.length > 0 && (
                  <Text className="text-xs text-ink-soft">
                    {t("drafts.attachments", { count: item.attachments.length })}
                  </Text>
                )}
                {item.scheduledAt && (
                  <Text className="text-xs font-bold text-brand">
                    {t("drafts.scheduledAt", { time: when(toMillis(item.scheduledAt)) })}
                  </Text>
                )}
                {item.failureReason && (
                  <Text className="text-xs font-bold text-danger">
                    {t("drafts.failed", {
                      reason:
                        reasonText(item.failureReason, { namespace: "notes" }) ??
                        item.failureReason,
                    })}
                  </Text>
                )}
                {item.updatedAt && (
                  <Text className="ml-auto text-xs text-ink-faint">
                    {when(toMillis(item.updatedAt))}
                  </Text>
                )}
              </View>
            </Pressable>
          </SwipeableRow>
        )}
        onEndReached={() => loadMore(drafts)}
        onRefresh={refresh.onRefresh}
        refreshing={refresh.refreshing}
        ListEmptyComponent={<Nothing of="drafts" />}
      />
      <ActionSheet
        visible={menuFor !== null}
        actions={
          menuFor
            ? [
                {
                  key: "publish",
                  label: t("drafts.publish"),
                  onPress: () => void publish(menuFor),
                },
                {
                  key: "delete",
                  label: t("drafts.delete"),
                  destructive: true,
                  onPress: () => deleteDraft(menuFor),
                },
              ]
            : []
        }
        onClose={() => setMenuFor(null)}
      />
    </View>
  );
}
