import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type common, notes } from "@tokuly/api";
import { rereadHighlights } from "@tokuly/core/stories";
import { STORIES_ANSWERS } from "@tokuly/core/stories/answers";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Check, Plus, Settings2 } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { usePlace } from "#/components/held";
import { NotRead, notRead, Spinner } from "#/components/page";
import { Row } from "#/components/row";
import { ScrollView } from "#/components/scroll-view";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { errorMessage } from "#/lib/errors";
import { pictureUrl } from "#/lib/picture";
import { say } from "#/lib/say";
import { sticker, useTheme } from "#/lib/theme";
import { StoryCover } from "./cover";
import { useHighlights } from "./data";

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
      await rereadHighlights(queryClient);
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

/** One round entry of the highlights row: a highlight, 新しいハイライト, 編集. */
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
  /** Not a highlight: an action of the owner. Its word stands whole, and the entry is as wide as it needs. */
  quiet?: boolean;
  children: ReactNode;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className={`items-center gap-1 active:opacity-70 ${quiet ? "min-w-[76px]" : "w-[76px]"}`}
    >
      {children}
      <Text
        numberOfLines={1}
        className={`text-center text-xs font-bold ${quiet ? "text-ink-soft" : "w-full text-ink"}`}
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
  // Unread is quiet on someone else's: their profile is whole without the row, which few have. One's own says it.
  const highlights = useHighlights(user.id);
  const place = usePlace(isSelf ? undefined : highlights);
  const list = highlights.data ?? [];
  // On one's own profile the row is always there.
  if (!isSelf && (place !== "here" || list.length === 0)) return null;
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
          label={t("highlights.createTitle")}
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
      await rereadHighlights(queryClient);
      say(STORIES_ANSWERS, answer.added ? "highlights.added" : "highlights.alreadyIn");
      onClose();
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "stories" })),
  });

  return (
    <Sheet visible={visible} onClose={onClose} testID="highlight-picker">
      <View className="gap-1 px-4 pb-6">
        <View className="pb-2">
          <Heading>{t("highlights.addTitle")}</Heading>
        </View>
        <Row
          testID="highlight-picker-new"
          leading={
            <View className="size-12 items-center justify-center rounded-full border-2 border-dashed border-line">
              <Plus size={20} color={colors.ink} />
            </View>
          }
          title={t("highlights.createTitle")}
          onPress={() => {
            onClose();
            router.push({ pathname: "/stories/highlights/edit", params: { storyId } });
          }}
        />
        {notRead(highlights) && <NotRead query={highlights} compact />}
        {highlights.data?.map((highlight) => (
          <Row
            key={highlight.id}
            testID={`highlight-picker-${highlight.id}`}
            leading={<HighlightFace cover={highlight.cover} />}
            title={highlight.title}
            note={t("highlights.count", { count: highlight.storyCount })}
            trailing={<Check size={20} color={colors["ink-faint"]} />}
            disabled={add.isPending}
            onPress={() => add.mutate(highlight)}
          />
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
