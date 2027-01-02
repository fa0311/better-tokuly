import { useStore } from "@tanstack/react-form";
import { type engagement, toDate } from "@tokuly/api";
import {
  BLOCKED_WORDS_FIELD_OF_REASON,
  blockedWordsRule,
  newWords,
  parseBlockedWords,
} from "@tokuly/core/engagement/rules";
import { formatDate } from "@tokuly/core/format";
import { Plus, X } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { sentFields, showRefusal, useAppForm } from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { UserRow } from "#/components/identity";
import { FlashList } from "#/components/list";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, ListSkeleton, NotRead, Page, Section, Skeleton } from "#/components/page";
import { FieldRow } from "#/components/text-field";
import { usePullRefresh } from "#/lib/pull-refresh";
import { useTheme } from "#/lib/theme";
import {
  useBlockedCommenters,
  useChangeRules,
  useModerationRules,
  useUnblockCommenter,
} from "./moderation";

/** The owner's screening rules: hold everything, hold links, and the words that send a comment to review. */
export function Rules() {
  const { t } = useTranslation("comments");
  const { colors } = useTheme();
  const rules = useModerationRules();
  const save = useChangeRules();

  if (rules.isLoadingError)
    return (
      <NotRead testID="comment-rules-failed" namespace="comments" query={rules} loading={null} />
    );
  if (!rules.data)
    return (
      <Page>
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-36 w-full" />
      </Page>
    );
  const { holdAll, holdLinks, blockedWords } = rules.data;

  return (
    <Page testID="comment-rules">
      <Section title={t("rules.reviewTitle")} lead={t("rules.reviewLead")}>
        <SwitchRow
          testID="comment-rules-hold-all"
          label={t("rules.holdAll")}
          hint={t("rules.holdAllHint")}
          value={holdAll}
          onChange={(value) => save.change({ holdAll: value })}
        />
        <SwitchRow
          testID="comment-rules-hold-links"
          label={t("rules.holdLinks")}
          hint={t("rules.holdLinksHint")}
          value={holdLinks}
          onChange={(value) => save.change({ holdLinks: value })}
        />
      </Section>
      <Section title={t("rules.wordsTitle")} lead={t("rules.wordsLead")}>
        <AddWords
          held={blockedWords}
          busy={save.isPending}
          onAdd={(words) => save.send({ blockedWords: [...blockedWords, ...words] })}
        />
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
                    save.change({ blockedWords: blockedWords.filter((known) => known !== word) })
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

/** Adds words that hold a comment, several at once if commas are between them. */
function AddWords({
  held,
  busy,
  onAdd,
}: {
  held: readonly string[];
  /** Another change of the rules is on its way. */
  busy: boolean;
  /** Rejects when the server refuses them; `undefined`: another account is in use. */
  onAdd(words: string[]): Promise<unknown>;
}) {
  const { t } = useTranslation("comments");
  const { colors } = useTheme();
  const form = useAppForm({
    defaultValues: { words: "" },
    onSubmit: async ({ value, formApi }) => {
      const words = newWords(parseBlockedWords(value.words), held);
      try {
        if (words.length > 0 && !(await onAdd(words))) return;
        sentFields(formApi, value, ["words"]);
      } catch (error) {
        showRefusal(formApi, error, BLOCKED_WORDS_FIELD_OF_REASON, "comments");
      }
    },
  });
  const empty = useStore(form.store, (state) => state.values.words.trim() === "");
  return (
    <View className="px-4 pt-3">
      <FieldRow>
        <View className="min-w-0 flex-1">
          <form.AppField name="words" validators={{ onChange: blockedWordsRule(held) }}>
            {(field) => (
              <field.TextField
                kind="verbatim"
                namespace="comments"
                testID="comment-rules-word"
                label={t("rules.wordPlaceholder")}
                labelHidden
                placeholder={t("rules.wordPlaceholder")}
                sends
                returnKeyType="done"
              />
            )}
          </form.AppField>
        </View>
        {/* In a box of its own, which the row puts at the field's height. */}
        <View>
          <form.AppForm>
            <form.SubmitButton
              testID="comment-rules-add"
              variant="secondary"
              icon={<Plus size={16} color={colors.ink} />}
              disabled={empty || busy}
            >
              {t("rules.addWord")}
            </form.SubmitButton>
          </form.AppForm>
        </View>
      </FieldRow>
    </View>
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
          <NotRead
            testID="comments-blocked-failed"
            namespace="comments"
            query={list}
            loading={null}
          />
        ) : (
          <EmptyState emoji="🕊️" title={t("blocked.empty")} body={t("blocked.emptyBody")} />
        )
      }
      renderItem={({ item }) => (
        <UserRow
          author={item.commenter}
          detail={formatDate(i18n.language, toDate(item.createdAt), "dateNumeric")}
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
