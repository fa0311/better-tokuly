import { FlashList } from "@shopify/flash-list";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notes, toMillis } from "@tokuly/api";
import { charCount } from "@tokuly/core/notes";
import { storyCover } from "@tokuly/core/stories";
import { formatterLocale } from "@tokuly/i18n/language";
import { Image } from "expo-image";
import { router, Stack } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { KeyboardAvoidingView } from "#/components/keyboard";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { mediaUrl } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { refreshHighlights, useArchivedStories, useHighlight } from "./data";
import { HIGHLIGHT_MAX_STORIES, HIGHLIGHT_TITLE_MAX } from "./highlights";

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
  const [title, setTitle] = useState<string>();
  /** The stories of the highlight, in playing order; `undefined` until an existing one's arrived. */
  const [picked, setPicked] = useState<string[] | undefined>(
    highlightId ? undefined : storyId ? [storyId] : [],
  );
  if (picked === undefined && current.data)
    setPicked(current.data.stories.map((story) => story.id));
  const selected = picked ?? [];
  const name = title ?? current.data?.highlight?.title ?? "";

  const pages = archive.data?.pages;
  const rows = useMemo(() => {
    const stories = pages?.flatMap((page) => page.stories) ?? [];
    return Array.from({ length: Math.ceil(stories.length / COLUMNS) }, (_, row) =>
      stories.slice(row * COLUMNS, (row + 1) * COLUMNS),
    );
  }, [pages]);

  const save = useMutation({
    mutationFn: () =>
      asAccount(async (account) => {
        const stories = account.api.service(notes.StoryService);
        const request = { title: name.trim(), storyIds: selected };
        if (highlightId) await stories.updateHighlight({ highlightId, ...request });
        else await stories.createHighlight(request);
        return true;
      }),
    onSuccess: async (done) => {
      if (!done) return;
      await refreshHighlights(queryClient);
      toast.success(highlightId ? t("highlights.saved") : t("highlights.created"));
      router.back();
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "stories" })),
  });

  const toggle = (id: string) => {
    if (selected.includes(id)) setPicked(selected.filter((other) => other !== id));
    else if (selected.length < HIGHLIGHT_MAX_STORIES) setPicked([...selected, id]);
  };
  const length = charCount(name.trim());
  const valid = length >= 1 && length <= HIGHLIGHT_TITLE_MAX && selected.length > 0;
  const waiting = archive.isPending || (Boolean(highlightId) && picked === undefined);
  const failed = current.isLoadingError ? current : archive.isLoadingError ? archive : undefined;

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <Stack.Screen
        options={{ title: highlightId ? t("highlights.editTitle") : t("highlights.createTitle") }}
      />
      <KeyboardAvoidingView className="flex-1">
        <FlashList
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
              <TextField
                testID="highlight-name"
                label={t("highlights.name")}
                value={name}
                maxLength={HIGHLIGHT_TITLE_MAX * 2}
                placeholder={t("highlights.namePlaceholder")}
                onChangeText={setTitle}
                error={
                  length > HIGHLIGHT_TITLE_MAX
                    ? t("highlights.nameTooLong", { count: HIGHLIGHT_TITLE_MAX })
                    : undefined
                }
              />
              <Text className="px-1 text-sm font-bold text-ink-soft">
                {t("highlights.pick", { count: selected.length })}
              </Text>
            </View>
          }
          renderItem={({ item: row }) => (
            <View className="flex-row gap-2 pb-2">
              {row.map((story) => {
                const order = selected.indexOf(story.id);
                const cover = mediaUrl(storyCover(story)?.url);
                const day = new Intl.DateTimeFormat(
                  formatterLocale(i18n.language, Intl.DateTimeFormat),
                  { month: "short", day: "numeric" },
                ).format(new Date(toMillis(story.createdAt)));
                return (
                  <Pressable
                    key={story.id}
                    testID={`highlight-story-${story.id}`}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: order >= 0 }}
                    accessibilityLabel={story.title || day}
                    onPress={() => toggle(story.id)}
                    className="aspect-[3/4] flex-1 overflow-hidden rounded-2xl bg-surface-3"
                    style={{ borderWidth: 2, borderColor: order >= 0 ? colors.ink : colors.line }}
                  >
                    {cover ? (
                      <Image
                        source={cover}
                        contentFit="cover"
                        style={{ width: "100%", height: "100%", opacity: order >= 0 ? 1 : 0.7 }}
                      />
                    ) : null}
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
              <EmptyState
                emoji="📷"
                title={t("highlights.noStories")}
                body={t("highlights.noStoriesBody")}
              />
            )
          }
          ListFooterComponent={<LoadMore query={archive} />}
        />
        <View className="flex-row gap-2 border-t border-line bg-bg px-4 pt-3 pb-2">
          <View className="flex-1">
            <Button
              testID="highlight-cancel"
              block
              variant="ghost"
              disabled={save.isPending}
              onPress={() => router.back()}
            >
              {t("highlights.cancel")}
            </Button>
          </View>
          <View className="flex-1">
            <Button
              testID="highlight-save"
              block
              disabled={!valid}
              loading={save.isPending}
              onPress={() => save.mutate()}
            >
              {highlightId ? t("highlights.save") : t("highlights.create")}
            </Button>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
