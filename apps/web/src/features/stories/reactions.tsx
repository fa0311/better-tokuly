import { useQueryClient } from "@tanstack/react-query";
import { QUICK_COUNT } from "@tokuly/core/emoji";
import { SmilePlus } from "lucide-react";
import { toast } from "sonner";
import { recordEmojiUse } from "#/features/emoji";
import { useQuickEmoji } from "#/features/emoji/quick";
import { EmojiPicker } from "#/features/engagement";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { patchStory, storyClient, useStory } from "./api";

/** Gives a story an emoji, or takes it back with "". */
export async function reactToStory(
  queryClient: ReturnType<typeof useQueryClient>,
  storyId: string,
  emoji: string,
): Promise<void> {
  if (emoji) await storyClient().reactToStory({ storyId, emoji });
  else await storyClient().removeStoryReaction({ storyId });
  patchStory(queryClient, storyId, (current) => ({ ...current, myReaction: emoji, viewed: true }));
}

/** Reacting to a friend's story from where it does not play (the map's card). */
export function StoryReactions({ storyId }: { storyId: string }) {
  const { t } = useTranslation("stories");
  const queryClient = useQueryClient();
  const given = useStory(storyId).data?.myReaction ?? "";
  const quick = useQuickEmoji(given ? [given] : []);
  const react = (emoji: string) =>
    void reactToStory(queryClient, storyId, emoji === given ? "" : emoji).catch((error: unknown) =>
      toast.error(errorMessage(error, { namespace: "stories" })),
    );
  return (
    <fieldset className="flex items-center justify-between gap-1" aria-label={t("viewer.react")}>
      {(quick ?? Array.from({ length: QUICK_COUNT }, () => "")).map((emoji, index) => (
        <button
          key={emoji || index}
          type="button"
          aria-label={emoji || undefined}
          aria-pressed={emoji !== "" && given === emoji}
          disabled={!emoji}
          onClick={() => {
            recordEmojiUse([emoji]);
            react(emoji);
          }}
          className={cn(
            "grid size-11 place-items-center rounded-full bg-surface-2 text-2xl hover:bg-surface-3",
            emoji && given === emoji && "bg-brand-soft ring-2 ring-brand",
          )}
        >
          <span aria-hidden>{emoji}</span>
        </button>
      ))}
      <EmojiPicker
        onPick={react}
        trigger={
          <button
            type="button"
            aria-label={t("viewer.moreReactions")}
            className="grid size-11 place-items-center rounded-full bg-surface-2 hover:bg-surface-3"
          >
            <SmilePlus className="size-5" />
          </button>
        }
      />
    </fieldset>
  );
}
