import { useQueryClient } from "@tanstack/react-query";
import { patchStory } from "@tokuly/core/stories";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "#/components/toast";
import { recordEmojiUse } from "#/features/emoji/data";
import { EmojiPicker } from "#/features/emoji/picker";
import { QuickReactions } from "#/features/emoji/quick-reactions";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { storyClient, useStory } from "./data";

/** A story takes one Unicode emoji as its reaction. */
export const STORY_EMOJI = { custom: false } as const;

/** Gives a story an emoji, or takes it back with "". */
export function useReactToStory(): (storyId: string, emoji: string) => Promise<void> {
  const queryClient = useQueryClient();
  return async (storyId, emoji) => {
    await asAccount<unknown>(async () => {
      if (emoji) await storyClient().reactToStory({ storyId, emoji });
      else await storyClient().removeStoryReaction({ storyId });
      patchStory(queryClient, storyId, (story) => ({ ...story, myReaction: emoji, viewed: true }));
    });
  };
}

/** Reacting to a friend's story from where it does not play (the map's card); as the web's. */
export function StoryReactions({ storyId }: { storyId: string }) {
  const { t } = useTranslation("stories");
  const given = useStory(storyId).data?.myReaction ?? "";
  const [picking, setPicking] = useState(false);
  const give = useReactToStory();
  const react = (emoji: string) =>
    void give(storyId, emoji === given ? "" : emoji).catch((error: unknown) =>
      toast.error(errorMessage(error, { namespace: "stories" })),
    );
  return (
    <>
      <QuickReactions
        offer={STORY_EMOJI}
        selected={given ? [given] : []}
        label={(emoji) => `${t("viewer.react")} ${emoji}`}
        onPick={(emoji) => {
          recordEmojiUse([emoji]);
          react(emoji);
        }}
        onMore={() => setPicking(true)}
      />
      <EmojiPicker
        visible={picking}
        once
        {...STORY_EMOJI}
        selected={given ? [given] : undefined}
        onPick={react}
        onClose={() => setPicking(false)}
      />
    </>
  );
}
