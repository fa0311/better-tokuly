import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type common, notes } from "@tokuly/api";
import { STORIES_ANSWERS } from "@tokuly/core/stories/answers";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Check, Plus, Settings2 } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useHeld } from "#/components/held";
import { NotRead, notRead, Spinner } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { errorMessage } from "#/lib/errors";
import { pictureUrl } from "#/lib/picture";
import { say } from "#/lib/say";
import { sticker, useTheme } from "#/lib/theme";
import { StoryCover } from "./cover";
import { refreshHighlights, useHighlights } from "./data";

/** A highlight holds at most this many stories. */
export const HIGHLIGHT_MAX_STORIES = 100;

/**
 * Removes a highlight from the profile (its stories stay in the archive). Resolves to whether it
 * worked; the account that asked is the one whose lists are read again.
 */
export function useDeleteHighlight(): (highlight: notes.Highlight) => Promise<boolean> {
  const queryClient = useQueryClient();
  return async (highlight) => {
    try {
      const done = await asAccount((account) =>
        account.api.service(notes.StoryService).deleteHighlight({ highlightId: highlight.id }),
      );
      // Another account took over meanwhile: nothing of this is said to it.
      if (!done) return true;
      await refreshHighlights(queryClient);
      say(STORIES_ANSWERS, "highlights.deleted");
      return true;
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "stories" }));
      return false;
    }
  };
}

/** The round picture of a highlight (or what stands in its place). */
function Circle({ cover, children }: { cover?: common.Image; children?: ReactNode }) {
  const { colors } = useTheme();
  const picture = pictureUrl(cover, 64);
  return (
    <View
      className="size-16 items-center justify-center overflow-hidden rounded-full bg-surface-3"
      style={sticker(colors, "sm")}
    >
      {picture ? (
        <Image source={picture} contentFit="cover" style={{ width: "100%", height: "100%" }} />
      ) : (
        children
      )}
    </View>
  );
}

/** One round entry of the highlights row: a highlight, 新規, 編集. */
function Entry({
  label,
  onPress,
  testID,
  quiet,
  children,
}: {
  label: string;
  onPress(): void;
  testID?: string;
  /** Not a highlight: an action of the owner. */
  quiet?: boolean;
  children: ReactNode;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="w-[76px] items-center gap-1 active:opacity-70"
    >
      {children}
      <Text
        numberOfLines={1}
        className={`w-full text-center text-xs font-bold ${quiet ? "text-ink-soft" : "text-ink"}`}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/**
 * The highlights on a profile, as on the web: titled groups of stories that stay. A tap plays
 * one; on their own profile the viewer can add one and edit, reorder or delete them (編集).
 * Nothing on a profile without highlights.
 */
export function ProfileHighlights({ user, isSelf }: { user: common.UserSummary; isSelf: boolean }) {
  const { t } = useTranslation("stories");
  const { colors } = useTheme();
  const highlights = useHighlights(user.id);
  // On one's own profile the row is always there.
  useHeld({ isLoading: highlights.isLoading && !isSelf });
  const list = highlights.data ?? [];
  if (!isSelf && !highlights.isLoadingError && list.length === 0) return null;
  return (
    <ScrollView
      testID="highlights"
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityLabel={t("highlights.title")}
      className="-mx-4"
      contentContainerClassName="gap-2.5 px-4 pb-1"
    >
      {isSelf && (
        <Entry
          quiet
          testID="highlight-new"
          label={t("highlights.new")}
          onPress={() => router.push("/stories/highlights/edit")}
        >
          <View className="size-16 items-center justify-center rounded-full border-2 border-dashed border-line">
            <Plus size={24} color={colors["ink-soft"]} />
          </View>
        </Entry>
      )}
      {notRead(highlights) && (
        <NotRead
          query={highlights}
          compact
          loading={
            <View className="size-16 items-center justify-center">
              <Spinner />
            </View>
          }
        />
      )}
      {list.map((highlight) => (
        <Entry
          key={highlight.id}
          testID={`highlight-${highlight.id}`}
          label={highlight.title}
          onPress={() =>
            router.push({
              pathname: "/stories/highlight/[highlightId]",
              params: { highlightId: highlight.id },
            })
          }
        >
          <Circle cover={highlight.cover} />
        </Entry>
      ))}
      {isSelf && list.length > 0 && (
        <Entry
          quiet
          testID="highlight-manage"
          label={t("highlights.manage")}
          onPress={() => router.push("/stories/highlights")}
        >
          <View className="size-16 items-center justify-center rounded-full bg-surface-2">
            <Settings2 size={24} color={colors["ink-soft"]} />
          </View>
        </Entry>
      )}
    </ScrollView>
  );
}

/**
 * Adds one story to a highlight: an existing one, or a new one made on the spot (the editor,
 * with the story ticked).
 */
export function HighlightPickerSheet({
  storyId,
  visible,
  onClose,
}: {
  storyId: string;
  visible: boolean;
  onClose(): void;
}) {
  const { t } = useTranslation("stories");
  const { colors } = useTheme();
  const me = useMe();
  const queryClient = useQueryClient();
  const highlights = useHighlights(visible ? (me?.user?.id ?? "") : "");

  const add = useMutation({
    // Every request of the piece of work is the account's that asked.
    mutationFn: (highlight: notes.Highlight) =>
      asAccount(async (account) => {
        const stories = account.api.service(notes.StoryService);
        const current = await stories.getHighlight({ highlightId: highlight.id });
        const storyIds = current.stories.map((story) => story.id);
        if (storyIds.includes(storyId)) return { added: false };
        await stories.updateHighlight({
          highlightId: highlight.id,
          title: highlight.title,
          storyIds: [...storyIds, storyId],
        });
        return { added: true };
      }),
    onSuccess: async (answer) => {
      if (!answer) return;
      await refreshHighlights(queryClient);
      say(STORIES_ANSWERS, answer.added ? "highlights.added" : "highlights.alreadyIn");
      onClose();
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "stories" })),
  });

  return (
    <Sheet visible={visible} onClose={onClose} testID="highlight-picker">
      <View className="gap-1 px-4 pb-6">
        <Text accessibilityRole="header" className="pb-2 text-lg font-black text-ink">
          {t("highlights.addTitle")}
        </Text>
        <Pressable
          testID="highlight-picker-new"
          accessibilityRole="button"
          onPress={() => {
            onClose();
            router.push({ pathname: "/stories/highlights/edit", params: { storyId } });
          }}
          className="min-h-14 flex-row items-center gap-3 rounded-2xl px-2 py-2 active:bg-surface-2"
        >
          <View className="size-12 items-center justify-center rounded-full border-2 border-dashed border-line">
            <Plus size={20} color={colors.ink} />
          </View>
          <Text className="font-black text-ink">{t("highlights.new")}</Text>
        </Pressable>
        {notRead(highlights) && <NotRead query={highlights} compact />}
        {highlights.data?.map((highlight) => (
          <Pressable
            key={highlight.id}
            testID={`highlight-picker-${highlight.id}`}
            accessibilityRole="button"
            disabled={add.isPending}
            onPress={() => add.mutate(highlight)}
            className={`min-h-14 flex-row items-center gap-3 rounded-2xl px-2 py-2 active:bg-surface-2 ${add.isPending ? "opacity-60" : ""}`}
          >
            <HighlightFace cover={highlight.cover} />
            <View className="min-w-0 flex-1">
              <Text numberOfLines={1} className="font-black text-ink">
                {highlight.title}
              </Text>
              <Text className="text-sm text-ink-soft">
                {t("highlights.count", { count: highlight.storyCount })}
              </Text>
            </View>
            <Check size={20} color={colors["ink-faint"]} />
          </Pressable>
        ))}
      </View>
    </Sheet>
  );
}

/** A highlight's cover, small, in a row of a list. */
export function HighlightFace({ cover }: { cover?: common.Image }) {
  return (
    <View className="size-12 overflow-hidden rounded-full border-2 border-ink bg-surface-3">
      <StoryCover image={cover} width={64} />
    </View>
  );
}
