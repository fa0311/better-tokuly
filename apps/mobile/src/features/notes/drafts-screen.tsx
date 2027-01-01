import { type notes, toMillis } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { router } from "expo-router";
import { BarChart3, CalendarClock, Send, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { IconButton } from "#/components/icon-button";
import { FlashList } from "#/components/list";
import { loadMore } from "#/components/load-more";
import { NotRead, notRead } from "#/components/page";
import { SwipeableRow } from "#/components/swipeable-row";
import { Nothing } from "#/features/create/nothing";
import { reasonText } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { usePullRefresh } from "#/lib/pull-refresh";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { useDeleteDraft, usePublishDraft } from "./actions";
import { composeHref } from "./compose-href";
import { useDrafts } from "./data";

const when = (ms: number) => formatDate(i18n.language, ms, "dateWordsTime");

/**
 * The drafts kept on the server (they follow the account to every device)
 * and the notes scheduled for later, as the web's: a tap goes on writing one, its buttons
 * post it now or delete it; a swipe to the left deletes it too.
 */
export function DraftsScreen() {
  const { t } = useTranslation(["notes", "common"]);
  const [scheduledOnly, setScheduledOnly] = useState(false);
  const drafts = useDrafts(scheduledOnly);
  const refresh = usePullRefresh(() => drafts.refetch());
  const list = drafts.data?.pages.flatMap((page) => page.drafts) ?? [];

  return (
    <View className="flex-1 bg-bg" testID="drafts-screen">
      <FlashList
        data={list}
        keyExtractor={(draft) => draft.id}
        renderItem={({ item }) => <DraftRow draft={item} />}
        onEndReached={() => loadMore(drafts)}
        onRefresh={refresh.onRefresh}
        refreshing={refresh.refreshing}
        ListHeaderComponent={
          <View className="px-4 py-2">
            <ChoiceChips
              testID="drafts-show"
              label={t("common:choose.show")}
              options={[
                { value: "all", label: t("drafts.all") },
                { value: "scheduled", label: t("drafts.scheduled") },
              ]}
              value={scheduledOnly ? "scheduled" : "all"}
              onChange={(value) => setScheduledOnly(value === "scheduled")}
            />
          </View>
        }
        ListEmptyComponent={
          notRead(drafts) ? <NotRead query={drafts} namespace="notes" /> : <Nothing of="drafts" />
        }
      />
    </View>
  );
}

function DraftRow({ draft }: { draft: notes.Draft }) {
  const { t } = useTranslation(["notes", "polls"]);
  const { colors } = useTheme();
  const publish = usePublishDraft();
  const remove = useDeleteDraft();
  const [sending, setSending] = useState(false);
  const deleteDraft = () =>
    void remove(draft).then((gone) => {
      if (gone) say(NOTES_ANSWERS, "drafts.deleted");
    });
  return (
    <SwipeableRow
      testID={`draft-swipe-${draft.id}`}
      right={{
        key: "delete",
        label: t("drafts.delete"),
        tone: "danger",
        icon: (ink) => <Trash2 size={20} color={ink} />,
        onPress: deleteDraft,
      }}
    >
      <Pressable
        testID={`draft-${draft.id}`}
        // The row is a group: its buttons stay reachable one by one.
        accessible={false}
        onPress={() => router.push(composeHref({ draft: draft.id }))}
        className="gap-1 border-b border-line bg-surface px-4 pt-3 pb-2 active:bg-surface-2"
      >
        <Text
          accessibilityRole="button"
          onPress={() => router.push(composeHref({ draft: draft.id }))}
          className="text-base text-ink"
          numberOfLines={3}
        >
          {draft.content?.text || t("drafts.noText")}
        </Text>
        {draft.content?.poll && (
          <View className="flex-row items-center gap-1">
            <BarChart3 size={14} color={colors["ink-faint"]} />
            <Text className="text-xs font-bold text-ink-faint">{t("polls:title")}</Text>
          </View>
        )}
        {draft.attachments.length > 0 && (
          <Text className="text-xs font-bold text-ink-faint">
            {t("drafts.attachments", { count: draft.attachments.length })}
          </Text>
        )}
        {draft.scheduledAt && (
          <View className="flex-row items-center gap-1.5">
            <CalendarClock size={16} color={colors["word-brand"]} />
            <Text className="text-sm font-black text-brand">
              {t("drafts.scheduledAt", { time: when(toMillis(draft.scheduledAt)) })}
            </Text>
          </View>
        )}
        {draft.failureReason && (
          <Text className="text-sm font-bold text-danger">
            {t("drafts.failed", {
              reason:
                reasonText(draft.failureReason, { namespace: "notes" }) ?? draft.failureReason,
            })}
          </Text>
        )}
        <View className="flex-row items-center gap-2">
          <Text className="flex-1 text-xs text-ink-faint">
            {draft.updatedAt ? when(toMillis(draft.updatedAt)) : ""}
          </Text>
          <IconButton
            testID={`draft-delete-${draft.id}`}
            label={t("drafts.delete")}
            icon={<Trash2 size={18} color={colors["ink-soft"]} />}
            onPress={deleteDraft}
          />
          <Button
            testID={`draft-publish-${draft.id}`}
            size="sm"
            loading={sending}
            icon={<Send size={16} color={colors["on-brand"]} />}
            onPress={() => {
              setSending(true);
              void publish(draft).finally(() => setSending(false));
            }}
          >
            {t("drafts.publish")}
          </Button>
        </View>
      </Pressable>
    </SwipeableRow>
  );
}
