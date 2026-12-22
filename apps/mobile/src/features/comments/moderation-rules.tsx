import { FlashList } from "@shopify/flash-list";
import { type engagement, toDate } from "@tokuly/api";
import { X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { SwitchRow } from "#/components/form-rows";
import { UserRow } from "#/components/identity";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, ListSkeleton, LoadFailed, Page, Section, Skeleton } from "#/components/page";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { usePullRefresh } from "#/lib/pull-refresh";
import { useTheme } from "#/lib/theme";
import {
  useBlockedCommenters,
  useChangeRules,
  useModerationRules,
  useUnblockCommenter,
} from "./moderation";

const MAX_WORDS = 200;
const MAX_WORD_LENGTH = 50;

/** The owner's screening rules: hold everything, hold links, and the words that send a comment to review. */
export function Rules() {
  const { t } = useTranslation("comments");
  const { colors } = useTheme();
  const rules = useModerationRules();
  const save = useChangeRules();
  const [draft, setDraft] = useState("");

  if (rules.isLoadingError)
    return (
      <LoadFailed
        testID="comment-rules-failed"
        namespace="comments"
        error={rules.error}
        retry={() => void rules.refetch()}
      />
    );
  if (!rules.data)
    return (
      <Page>
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-36 w-full" />
      </Page>
    );
  const { holdAll, holdLinks, blockedWords } = rules.data;

  const add = () => {
    // Several words can be typed at once, separated by commas.
    const words = new Set(
      draft
        .split(/[,、\n]/)
        .map((word) => word.trim().slice(0, MAX_WORD_LENGTH))
        .filter(
          (word) =>
            word && !blockedWords.some((known) => known.toLowerCase() === word.toLowerCase()),
        ),
    );
    if (blockedWords.length + words.size > MAX_WORDS) {
      toast.error(t("rules.tooMany", { count: MAX_WORDS }));
      return;
    }
    if (words.size === 0) {
      setDraft("");
      return;
    }
    // What was typed stays in the field when it could not be saved.
    save.mutate({ blockedWords: [...blockedWords, ...words] }, { onSuccess: () => setDraft("") });
  };

  return (
    <Page testID="comment-rules">
      <Section title={t("rules.reviewTitle")} lead={t("rules.reviewLead")}>
        <SwitchRow
          testID="comment-rules-hold-all"
          label={t("rules.holdAll")}
          hint={t("rules.holdAllHint")}
          value={holdAll}
          onChange={(value) => save.mutate({ holdAll: value })}
        />
        <SwitchRow
          testID="comment-rules-hold-links"
          label={t("rules.holdLinks")}
          hint={t("rules.holdLinksHint")}
          value={holdLinks}
          onChange={(value) => save.mutate({ holdLinks: value })}
        />
      </Section>
      <Section title={t("rules.wordsTitle")} lead={t("rules.wordsLead")}>
        <View className="flex-row items-end gap-2 px-4 pt-3">
          <View className="min-w-0 flex-1">
            <TextField
              testID="comment-rules-word"
              label={t("rules.wordPlaceholder")}
              value={draft}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              onChangeText={setDraft}
              onSubmitEditing={add}
            />
          </View>
          {/* In a box of its own, which the row puts at the field's height. */}
          <View>
            <Button
              testID="comment-rules-add"
              disabled={!draft.trim() || save.isPending}
              onPress={add}
            >
              {t("rules.addWord")}
            </Button>
          </View>
        </View>
        {blockedWords.length === 0 ? (
          <Text className="px-5 py-3 text-sm text-ink-faint">{t("rules.noWords")}</Text>
        ) : (
          <View testID="comment-rules-words" className="flex-row flex-wrap gap-2 px-4 py-3">
            {blockedWords.map((word) => (
              <View
                key={word}
                className="max-w-full flex-row items-center rounded-full bg-surface-2 pl-3"
              >
                <Text className="min-w-0 shrink text-sm font-bold text-ink">{word}</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t("rules.removeWord", { word })}
                  disabled={save.isPending}
                  onPress={() =>
                    save.mutate({ blockedWords: blockedWords.filter((known) => known !== word) })
                  }
                  className="size-11 items-center justify-center"
                >
                  <X size={16} color={colors["ink-soft"]} />
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </Section>
    </Page>
  );
}

/** The people the owner stopped from commenting, each with a way back. */
export function BlockedCommenters() {
  const { t, i18n } = useTranslation("comments");
  const list = useBlockedCommenters();
  const unblock = useUnblockCommenter();
  const refresh = usePullRefresh(() => list.refetch());
  const people: engagement.BlockedCommenter[] =
    list.data?.pages.flatMap((page) => page.commenters) ?? [];
  return (
    <FlashList
      testID="comments-blocked"
      data={people}
      keyExtractor={(blocked) => blocked.id}
      contentContainerStyle={{ paddingTop: 8, paddingBottom: 48 }}
      {...refresh}
      onEndReached={() => loadMore(list)}
      ListHeaderComponent={
        <Text className="px-5 pb-3 text-sm leading-5 text-ink-soft">{t("blocked.lead")}</Text>
      }
      ListFooterComponent={<LoadMore query={list} />}
      ListEmptyComponent={
        list.isPending ? (
          <ListSkeleton rows={3} />
        ) : list.isLoadingError ? (
          <LoadFailed
            testID="comments-blocked-failed"
            namespace="comments"
            error={list.error}
            retry={() => void list.refetch()}
          />
        ) : (
          <EmptyState emoji="🕊️" title={t("blocked.empty")} body={t("blocked.emptyBody")} />
        )
      }
      renderItem={({ item }) => (
        <UserRow
          author={item.commenter}
          detail={toDate(item.createdAt)?.toLocaleDateString(i18n.language)}
        >
          <Button
            testID={`comment-unblock-${item.id}`}
            size="sm"
            variant="secondary"
            loading={unblock.isPending && unblock.variables.id === item.id}
            disabled={unblock.isPending}
            onPress={() => unblock.mutate(item)}
          >
            {t("blocked.unblock")}
          </Button>
        </UserRow>
      )}
    />
  );
}
