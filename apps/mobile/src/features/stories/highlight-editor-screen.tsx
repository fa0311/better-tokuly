import { FlashList, type FlashListRef } from "@shopify/flash-list";
import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { notes, toMillis } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { charCount } from "@tokuly/core/notes";
import {
  HIGHLIGHT_FIELD_OF_REASON,
  HIGHLIGHT_TITLE_MAX,
  highlightTitleRule,
} from "@tokuly/core/notes/rules";
import { rereadHighlights, storyCover } from "@tokuly/core/stories";
import { STORIES_ANSWERS } from "@tokuly/core/stories/answers";
import { router, Stack } from "expo-router";
import { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { reasonOf, SentFields, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { KeyboardAvoidingView } from "#/components/keyboard";
import { useUnsavedGuard } from "#/components/leave-guard";
import { LoadMore, loadMore } from "#/components/load-more";
import { LoadFailed, Spinner } from "#/components/page";
import { Reveal } from "#/components/reveal";
import { Nothing } from "#/features/create/nothing";
import { asAccount } from "#/features/session/as-account";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { StoryCover } from "./cover";
import { useArchivedStories, useHighlight } from "./data";
import { HIGHLIGHT_MAX_STORIES } from "./highlights";

const COLUMNS = 3;

/**
 * Creates a highlight, or changes the title and the stories of one, as the web's dialog: a name,
 * and the viewer's kept stories to tick, numbered in the order they will play. `storyId` is
 * ticked from the start (a new highlight made from one story).
 */
export function HighlightEditorScreen({
  highlightId,
  storyId,
}: {
  highlightId?: string;
  storyId?: string;
}) {
  const { t, i18n } = useTranslation("stories");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const archive = useArchivedStories("");
  const current = useHighlight(highlightId);
  const list = useRef<FlashListRef<notes.Story[]>>(null);
  /** The stories of the highlight, in playing order; `undefined` until an existing one's arrived. */
  const [picked, setPicked] = useState<string[] | undefined>(
    highlightId ? undefined : storyId ? [storyId] : [],
  );
  const [opened, setOpened] = useState(picked);
  if (picked === undefined && current.data) {
    const ids = current.data.stories.map((story) => story.id);
    setPicked(ids);
    setOpened(ids);
  }
  const selected = picked ?? [];

  const pages = archive.data?.pages;
  const rows = useMemo(() => {
    const stories = pages?.flatMap((page) => page.stories) ?? [];
    return Array.from({ length: Math.ceil(stories.length / COLUMNS) }, (_, row) =>
      stories.slice(row * COLUMNS, (row + 1) * COLUMNS),
    );
  }, [pages]);

  const form = useAppForm({
    // The title of an existing one comes with it, unless something was typed before.
    defaultValues: { title: current.data?.highlight?.title ?? "" },
    onSubmit: async ({ value, formApi }) => {
      const request = { title: value.title.trim(), storyIds: selected };
      try {
        const done = await asAccount(async (account) => {
          const stories = account.api.service(notes.StoryService);
          if (highlightId) await stories.updateHighlight({ highlightId, ...request });
          else await stories.createHighlight(request);
          return true;
        });
        if (!done) return;
        await rereadHighlights(queryClient);
        say(STORIES_ANSWERS, highlightId ? "highlights.saved" : "highlights.created");
        guard.leave(() => router.back());
      } catch (error) {
        showRefusal(formApi, error, HIGHLIGHT_FIELD_OF_REASON, "stories");
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const changed = useStore(form.store, (state) => !state.isDefaultValue);
  const guard = useUnsavedGuard(changed || selected.join() !== (opened ?? []).join());

  const toggle = (id: string) => {
    if (selected.includes(id)) setPicked(selected.filter((other) => other !== id));
    else if (selected.length < HIGHLIGHT_MAX_STORIES) setPicked([...selected, id]);
  };
  const waiting = archive.isPending || (Boolean(highlightId) && picked === undefined);
  const failed = current.isLoadingError ? current : archive.isLoadingError ? archive : undefined;

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <Stack.Screen
        options={{ title: highlightId ? t("highlights.editTitle") : t("highlights.createTitle") }}
      />
      <KeyboardAvoidingView className="flex-1">
        {/* The name stands over the stories: a list scrolled down goes back to it. */}
        <Reveal value={() => list.current?.scrollToOffset({ offset: 0, animated: false })}>
          <SentFields sending={submitting} className="flex-1">
            <FlashList
              ref={list}
              testID="highlight-editor"
              data={waiting || failed ? [] : rows}
              keyExtractor={(row) => row[0]?.id ?? ""}
              extraData={selected}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 24 }}
              onEndReached={() => loadMore(archive)}
              ListHeaderComponent={
                <View className="gap-4 pb-2">
                  <Text className="text-sm leading-5 text-ink-soft">{t("highlights.lead")}</Text>
                  <form.AppField
                    name="title"
                    validators={{
                      onChange: ({ value }) =>
                        charCount(value.trim()) > HIGHLIGHT_TITLE_MAX
                          ? t("highlights.nameTooLong", { count: HIGHLIGHT_TITLE_MAX })
                          : reasonOf(highlightTitleRule, value),
                    }}
                  >
                    {(field) => (
                      <field.TextField
                        live
                        namespace="stories"
                        testID="highlight-name"
                        label={t("highlights.name")}
                        maxLength={HIGHLIGHT_TITLE_MAX * 2}
                        placeholder={t("highlights.namePlaceholder")}
                      />
                    )}
                  </form.AppField>
                  <Text className="px-1 text-sm font-bold text-ink-soft">
                    {t("highlights.pick", { count: selected.length })}
                  </Text>
                </View>
              }
              renderItem={({ item: row }) => (
                <View className="flex-row gap-2 pb-2">
                  {row.map((story) => {
                    const order = selected.indexOf(story.id);
                    const day = formatDate(i18n.language, toMillis(story.createdAt), "dateNumeric");
                    return (
                      <Pressable
                        key={story.id}
                        testID={`highlight-story-${story.id}`}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: order >= 0 }}
                        accessibilityLabel={story.title || day}
                        onPress={() => toggle(story.id)}
                        className="aspect-[3/4] flex-1 overflow-hidden rounded-2xl bg-surface-3"
                        style={{
                          borderWidth: 2,
                          borderColor: order >= 0 ? colors.ink : colors.line,
                        }}
                      >
                        <StoryCover
                          image={storyCover(story)}
                          width={160}
                          opacity={order >= 0 ? 1 : 0.7}
                        />
                        <View
                          className={`absolute top-1.5 right-1.5 size-6 items-center justify-center rounded-full border-2 ${order >= 0 ? "bg-lime" : "bg-surface/80"}`}
                          style={{ borderColor: colors.ink }}
                        >
                          {order >= 0 ? (
                            <Text className="text-xs font-black" style={{ color: INK_ON_BRIGHT }}>
                              {order + 1}
                            </Text>
                          ) : null}
                        </View>
                        {story.title ? (
                          <Text
                            numberOfLines={1}
                            className="absolute inset-x-0 bottom-0 bg-black/55 px-1.5 py-0.5 text-[11px] font-bold text-white"
                          >
                            {story.title}
                          </Text>
                        ) : null}
                      </Pressable>
                    );
                  })}
                  {Array.from({ length: COLUMNS - row.length }, (_, pad) => (
                    <View key={pad} className="flex-1" />
                  ))}
                </View>
              )}
              ListEmptyComponent={
                failed ? (
                  <LoadFailed
                    error={failed.error}
                    namespace="stories"
                    retry={() => void failed.refetch()}
                  />
                ) : waiting ? (
                  <Spinner />
                ) : (
                  <Nothing of="highlightStories" />
                )
              }
              ListFooterComponent={<LoadMore query={archive} />}
            />
          </SentFields>
        </Reveal>
        <View className="flex-row gap-2 border-t border-line bg-bg px-4 pt-3 pb-2">
          <View className="flex-1">
            <Button
              testID="highlight-cancel"
              block
              variant="ghost"
              disabled={submitting}
              onPress={() => router.back()}
            >
              {t("highlights.cancel")}
            </Button>
          </View>
          <View className="flex-1">
            <form.AppForm>
              <form.SubmitButton testID="highlight-save" block disabled={selected.length === 0}>
                {highlightId ? t("highlights.save") : t("highlights.create")}
              </form.SubmitButton>
            </form.AppForm>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
